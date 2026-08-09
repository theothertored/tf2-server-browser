// Turns the raw (map, timestamp, player_count, player_hours) history returned by
// GET /api/server-details-v2/:ip into the "generic stats" summary (vanilla/custom map
// hours, and per-session averages) shown on serverbrowser.tf's own server detail page.
//
// Mirrors `StatsAtAGlance` from
// https://github.com/serverbrowser-tf/serverbrowser.tf/blob/master/client/src/charts.tsx

import { ServerBrowserDotTFOfficialMaps } from '@/state/servers/server-browser-dot-tf/ServerBrowserDotTFOfficialMaps';
import { ServerStatistics_hoursByMap, ServerStatistics_mapToGamemode } from '@/ui/server-statistics/ServerStatistics_mapHours';

export interface BasicStatsEntry
{
    map: string;
    player_count: number;
    player_hours: number;
    timestamp: number;
}

export interface BasicStats
{
    vanillaMaps: number;
    vanillaHours: number;
    customMaps: number;
    customHours: number;
    averageSession?: {
        hours: number;
        maps: number;
        gamemodes: number;
    };
}

export function BasicStats_build(rawEntries: readonly BasicStatsEntry[]): BasicStats
{
    const hoursByMap = ServerStatistics_hoursByMap(rawEntries);

    let vanillaMaps = 0;
    let vanillaHours = 0;
    let customMaps = 0;
    let customHours = 0;
    for (const [map, hours] of hoursByMap)
    {
        if (ServerBrowserDotTFOfficialMaps.has(map))
        {
            vanillaMaps += 1;
            vanillaHours += hours;
        }
        else
        {
            customMaps += 1;
            customHours += hours;
        }
    }

    // The API returns one entry per (map, timestamp) - collapse to one concurrent
    // player count per timestamp (a map change mid-session shouldn't look like a drop to 0).
    const playerCountByTimestamp = new Map<number, number>();
    for (const entry of rawEntries)
        playerCountByTimestamp.set(entry.timestamp, Math.max(entry.player_count, playerCountByTimestamp.get(entry.timestamp) ?? 0));

    const sortedEntries = [...rawEntries].sort((a, b) => a.timestamp - b.timestamp);

    let hoursPlayed = 0;
    let sessions = 0;
    let sessionStart = -1;
    let lastTimestamp = -1;
    let mapsForActiveSessions = 0;
    let gamemodesForActiveSessions = 0;
    const mapsForThisSession = new Set<string>();
    const gamemodesForThisSession = new Set<string>();

    for (const entry of sortedEntries)
    {
        const timestamp = entry.timestamp;
        const playerCount = playerCountByTimestamp.get(timestamp) ?? 0;

        // A session ends once the server empties out, goes quiet for a full day, or has a
        // long enough gap in observations that we can no longer trust it was continuously active.
        if (sessionStart > 0 &&
            (playerCount <= 3 ||
                timestamp - sessionStart > 60 * 60 * 24 ||
                timestamp - lastTimestamp > 60 * 30 * 2))
        {
            hoursPlayed += (lastTimestamp - sessionStart + 60 * 30) / 3600;
            sessionStart = -1;
        }

        if (playerCount >= 10)
        {
            if (sessionStart < 0)
            {
                mapsForActiveSessions += mapsForThisSession.size;
                gamemodesForActiveSessions += gamemodesForThisSession.size;
                mapsForThisSession.clear();
                gamemodesForThisSession.clear();
                sessions += 1;
                sessionStart = timestamp;
            }
        }

        if (sessionStart > 0 && entry.map)
        {
            mapsForThisSession.add(entry.map);
            gamemodesForThisSession.add(ServerStatistics_mapToGamemode(entry.map));
        }

        lastTimestamp = timestamp;
    }
    gamemodesForActiveSessions += gamemodesForThisSession.size;

    const stats: BasicStats = {
        vanillaMaps,
        vanillaHours,
        customMaps,
        customHours,
    };

    if (sessions > 0)
    {
        stats.averageSession = {
            hours: hoursPlayed / sessions,
            maps: mapsForActiveSessions / sessions,
            gamemodes: gamemodesForActiveSessions / sessions,
        };
    }

    return stats;
}
