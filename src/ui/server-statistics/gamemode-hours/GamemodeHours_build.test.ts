import { GamemodeHours_build } from "@/ui/server-statistics/gamemode-hours/GamemodeHours_build";
import { expect, test } from "vitest";

test('empty input produces an empty list', () =>
{
    expect(GamemodeHours_build([])).toEqual([]);
});

test('groups maps into gamemodes by prefix and sorts descending', () =>
{
    const result = GamemodeHours_build([
        { map: 'cp_badlands', player_hours: 5 },
        { map: 'cp_process_final', player_hours: 5 },
        { map: 'koth_viaduct', player_hours: 12 },
    ]);

    expect(result).toEqual([
        { gamemode: 'koth', hours: 12 },
        { gamemode: 'cp', hours: 10 },
    ]);
});

test('a map with no underscore is its own gamemode', () =>
{
    expect(GamemodeHours_build([{ map: 'itemtest', player_hours: 1 }]))
        .toEqual([{ gamemode: 'itemtest', hours: 1 }]);
});
