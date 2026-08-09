// Turns the raw (map, timestamp, player_count) history returned by
// GET /api/server-details-v2/:ip into a "this week vs. previous weeks" overlay,
// so day/night and weekday/weekend patterns are easy to compare at a glance.
//
// This buckets the last (up to) 4 weeks of history into 30-minute slots keyed by
// "minutes since the start of the week" (a rolling Sun 00:00 -> Sat 23:59 axis),
// so multiple weeks can be drawn as overlapping lines on the same x-axis.

export type PlayerCountGraphWeekKey = 'thisWeek' | 'lastWeek' | 'twoWeeksAgo' | 'threeWeeksAgo';

export const PlayerCountGraph_weekKeys: readonly PlayerCountGraphWeekKey[] = ['thisWeek', 'lastWeek', 'twoWeeksAgo', 'threeWeeksAgo'];

export const PlayerCountGraph_weekLabels: Record<PlayerCountGraphWeekKey, string> = {
    thisWeek: 'This week',
    lastWeek: 'Last week',
    twoWeeksAgo: '2 weeks ago',
    threeWeeksAgo: '3 weeks ago',
};

export type PlayerCountGraphBucket = {
    minutesSinceStartOfWeek: number;
} & { [K in PlayerCountGraphWeekKey]?: number };

export type PlayerCountGraphOverlay = {
    buckets: PlayerCountGraphBucket[];
    // How many weeks back we have any real (non-empty) history for, 0-3.
    // Only weeks up to this point are worth drawing.
    maxWeeksAvailable: number;
    maxPlayerCount: number;
    hasAnyData: boolean;
};

const MINUTES_PER_DAY = 60 * 24;
const MINUTES_PER_WEEK = MINUTES_PER_DAY * 7;
const SECONDS_PER_WEEK = MINUTES_PER_WEEK * 60;
const BUCKET_MINUTES = 30;
const BUCKET_SECONDS = BUCKET_MINUTES * 60;

function startOfWeekUnix(date: Date): number
{
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - d.getDay());
    return Math.floor(d.getTime() / 1000);
}

export function PlayerCountGraph_buildWeeklyOverlay(
    rawEntries: readonly { timestamp: number; player_count: number; }[],
    now: Date = new Date(),
): PlayerCountGraphOverlay
{
    const buckets: PlayerCountGraphBucket[] = [];
    const bucketsByMinute = new Map<number, PlayerCountGraphBucket>();
    for (let minute = 0; minute < MINUTES_PER_WEEK; minute += BUCKET_MINUTES)
    {
        const bucket: PlayerCountGraphBucket = { minutesSinceStartOfWeek: minute };
        buckets.push(bucket);
        bucketsByMinute.set(minute, bucket);
    }

    let maxWeeksAvailable = 0;
    let maxPlayerCount = 0;

    if (rawEntries.length === 0)
        return { buckets, maxWeeksAvailable, maxPlayerCount, hasAnyData: false };

    // The API returns one entry per (map, timestamp) - collapse to one concurrent
    // player count per timestamp (a map change mid-session shouldn't look like a drop to 0).
    const byTimestamp = new Map<number, number>();
    for (const entry of rawEntries)
    {
        const existing = byTimestamp.get(entry.timestamp);
        byTimestamp.set(entry.timestamp, existing === undefined ? entry.player_count : Math.max(existing, entry.player_count));
    }

    const inputSource = Array.from(byTimestamp, ([timestamp, player_count]) => ({ timestamp, player_count }))
        .sort((a, b) => a.timestamp - b.timestamp);

    const nowUnix = Math.floor(now.getTime() / 1000);
    const startOfThisWeek = startOfWeekUnix(now);
    const start = startOfThisWeek - 3 * SECONDS_PER_WEEK;
    const end = startOfThisWeek + SECONDS_PER_WEEK;

    let weeksAgo = 3;
    let current = start;
    let inputIndex = 0;

    outerLoop:
    while (current < end)
    {
        for (let secondsIntoWeek = 0; secondsIntoWeek < SECONDS_PER_WEEK; secondsIntoWeek += BUCKET_SECONDS, current += BUCKET_SECONDS)
        {
            if (current > nowUnix)
                break outerLoop;

            if (inputSource[inputIndex] === undefined && current + BUCKET_SECONDS > end)
                break outerLoop;

            while (inputSource[inputIndex] !== undefined && inputSource[inputIndex]!.timestamp < current)
                inputIndex += 1;

            const record = inputSource[inputIndex] ?? { player_count: 0, timestamp: current };

            let playerCount = record.player_count;
            if (record.timestamp >= current + BUCKET_SECONDS)
            {
                // No recorded observation falls into this slot.
                if (inputIndex === 0)
                    continue; // Before history started being collected - leave it blank rather than drawing a false 0.
                playerCount = 0;
            }

            const bucket = bucketsByMinute.get(secondsIntoWeek / 60);
            if (!bucket)
                continue;

            if (playerCount !== 0)
                maxWeeksAvailable = Math.max(weeksAgo, maxWeeksAvailable);

            maxPlayerCount = Math.max(maxPlayerCount, playerCount);

            const key = PlayerCountGraph_weekKeys[weeksAgo];
            if (key)
                bucket[key] = playerCount;
        }

        weeksAgo -= 1;
    }

    return { buckets, maxWeeksAvailable, maxPlayerCount, hasAnyData: true };
}
