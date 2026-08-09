// Turns the raw (map, player_hours) history into a "hours played per map" list,
// sorted descending, mirroring `serverStatsGroupByMap` + `TotalMapTable` from
// https://github.com/serverbrowser-tf/serverbrowser.tf/blob/master/client/src/charts.tsx

import { ServerStatistics_hoursByMap } from '@/ui/server-statistics/ServerStatistics_mapHours';

export interface MapHoursEntry
{
    map: string;
    hours: number;
}

export function MapHours_build(rawEntries: readonly { map: string; player_hours: number; }[]): MapHoursEntry[]
{
    const hoursByMap = ServerStatistics_hoursByMap(rawEntries);

    return Array.from(hoursByMap, ([map, hours]) => ({ map, hours }))
        .sort((a, b) => b.hours - a.hours);
}
