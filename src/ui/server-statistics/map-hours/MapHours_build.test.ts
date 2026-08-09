import { MapHours_build } from "@/ui/server-statistics/map-hours/MapHours_build";
import { expect, test } from "vitest";

test('empty input produces an empty list', () =>
{
    expect(MapHours_build([])).toEqual([]);
});

test('sums hours per map and sorts descending', () =>
{
    const result = MapHours_build([
        { map: 'ze_krusty_krab_skial_4', player_hours: 10 },
        { map: 'ze_santassination_s4', player_hours: 20 },
        { map: 'ze_krusty_krab_skial_4', player_hours: 5 },
    ]);

    expect(result).toEqual([
        { map: 'ze_santassination_s4', hours: 20 },
        { map: 'ze_krusty_krab_skial_4', hours: 15 },
    ]);
});
