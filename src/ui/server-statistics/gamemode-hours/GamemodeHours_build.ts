// Turns the raw (map, player_hours) history into a "hours played per gamemode" list,
// sorted descending. Gamemode is inferred from the map name prefix (e.g. "cp_", "koth_"),
// mirroring `mapToGamemode` from
// https://github.com/serverbrowser-tf/serverbrowser.tf/blob/master/client/src/charts.tsx

import { ServerStatistics_hoursByMap, ServerStatistics_mapToGamemode } from '@/ui/server-statistics/ServerStatistics_mapHours';

export interface GamemodeHoursEntry
{
    gamemode: string;
    hours: number;
}

export function GamemodeHours_build(rawEntries: readonly { map: string; player_hours: number; }[]): GamemodeHoursEntry[]
{
    const hoursByMap = ServerStatistics_hoursByMap(rawEntries);

    const hoursByGamemode = new Map<string, number>();
    for (const [map, hours] of hoursByMap)
    {
        const gamemode = ServerStatistics_mapToGamemode(map);
        hoursByGamemode.set(gamemode, (hoursByGamemode.get(gamemode) ?? 0) + hours);
    }

    return Array.from(hoursByGamemode, ([gamemode, hours]) => ({ gamemode, hours }))
        .sort((a, b) => b.hours - a.hours);
}
