import { PlayerCountGraph_buildWeeklyOverlay } from "@/ui/server-statistics/player-count-graph/PlayerCountGraph_buildWeeklyOverlay";
import { expect, test } from "vitest";

// Wednesday, halfway through the week, used as a fixed "now" for deterministic tests.
const FIXED_NOW = new Date(2024, 0, 3, 12, 0, 0, 0);

function unixOffsetMinutesAgo(now: Date, minutesAgo: number): number
{
    return Math.floor(now.getTime() / 1000) - minutesAgo * 60;
}

test('empty input produces a full grid of empty buckets and no data flag', () =>
{
    const overlay = PlayerCountGraph_buildWeeklyOverlay([], FIXED_NOW);

    expect(overlay.hasAnyData).toBe(false);
    expect(overlay.maxWeeksAvailable).toBe(0);
    expect(overlay.maxPlayerCount).toBe(0);
    // 7 days * 24 hours * 2 (30-minute buckets per hour)
    expect(overlay.buckets).toHaveLength(7 * 24 * 2);
});

test('recent entries land in the "thisWeek" series', () =>
{
    const overlay = PlayerCountGraph_buildWeeklyOverlay([
        { timestamp: unixOffsetMinutesAgo(FIXED_NOW, 10), player_count: 12 },
        { timestamp: unixOffsetMinutesAgo(FIXED_NOW, 40), player_count: 8 },
    ], FIXED_NOW);

    expect(overlay.hasAnyData).toBe(true);
    expect(overlay.maxPlayerCount).toBe(12);
    expect(overlay.maxWeeksAvailable).toBe(0);

    const bucketsWithThisWeek = overlay.buckets.filter(b => b.thisWeek !== undefined);
    expect(bucketsWithThisWeek.length).toBeGreaterThan(0);
});

test('activity several weeks back extends maxWeeksAvailable', () =>
{
    const overlay = PlayerCountGraph_buildWeeklyOverlay([
        { timestamp: unixOffsetMinutesAgo(FIXED_NOW, 10), player_count: 5 },
        { timestamp: unixOffsetMinutesAgo(FIXED_NOW, 60 * 24 * 7 * 3 + 10), player_count: 20 },
    ], FIXED_NOW);

    expect(overlay.maxWeeksAvailable).toBe(3);
    expect(overlay.maxPlayerCount).toBe(20);
});

test('multiple map entries at the same timestamp collapse to the max concurrent count', () =>
{
    const timestamp = unixOffsetMinutesAgo(FIXED_NOW, 10);
    const overlay = PlayerCountGraph_buildWeeklyOverlay([
        { timestamp, player_count: 3 },
        { timestamp, player_count: 9 },
    ], FIXED_NOW);

    expect(overlay.maxPlayerCount).toBe(9);
});
