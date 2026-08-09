// Shared helpers for turning raw (map, player_hours) history into per-map and
// per-gamemode totals, used by the map hours table, gamemode pie chart, and
// basic stats panel.

export function ServerStatistics_mapToGamemode(map: string): string
{
    const underscoreIndex = map.indexOf('_');
    return (underscoreIndex >= 0 ? map.substring(0, underscoreIndex) : map).toLowerCase();
}

export function ServerStatistics_hoursByMap(rawEntries: readonly { map: string; player_hours: number; }[]): Map<string, number>
{
    const hoursByMap = new Map<string, number>();
    for (const entry of rawEntries)
    {
        if (!entry.map) continue;
        hoursByMap.set(entry.map, (hoursByMap.get(entry.map) ?? 0) + entry.player_hours);
    }
    return hoursByMap;
}
