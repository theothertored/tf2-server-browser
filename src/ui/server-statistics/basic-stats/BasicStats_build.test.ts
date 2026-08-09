import { BasicStats_build } from "@/ui/server-statistics/basic-stats/BasicStats_build";
import { expect, test } from "vitest";

test('empty input has no map hours and no session average', () =>
{
    const stats = BasicStats_build([]);

    expect(stats.vanillaMaps).toBe(0);
    expect(stats.vanillaHours).toBe(0);
    expect(stats.customMaps).toBe(0);
    expect(stats.customHours).toBe(0);
    expect(stats.averageSession).toBeUndefined();
});

test('splits hours between official and custom maps', () =>
{
    const stats = BasicStats_build([
        { map: 'cp_badlands', player_count: 12, player_hours: 6, timestamp: 0 },
        { map: 'cp_some_custom_map', player_count: 12, player_hours: 4, timestamp: 1800 },
    ]);

    expect(stats.vanillaMaps).toBe(1);
    expect(stats.vanillaHours).toBe(6);
    expect(stats.customMaps).toBe(1);
    expect(stats.customHours).toBe(4);
});

// Unix timestamps in the tens-of-thousands range (`sessionStart > 0` degenerates for a
// literal 0, which real unix timestamps never are).
const BASE_TIMESTAMP = 1_700_000_000;

test('a single sustained high-population session produces an average', () =>
{
    const entries = [];
    for (let i = 0; i < 10; i++)
        entries.push({ map: 'cp_badlands', player_count: 20, player_hours: 10, timestamp: BASE_TIMESTAMP + i * 1800 });

    const stats = BasicStats_build(entries);

    expect(stats.averageSession).toBeDefined();
    // Matches an upstream quirk: a session's map set is only folded into the running total
    // once the *next* session starts, so the still-open (only) session never contributes maps.
    expect(stats.averageSession!.maps).toBe(0);
    expect(stats.averageSession!.gamemodes).toBe(1);
    // Same quirk applies to hours: they're only added to the total once a session closes,
    // so a session still open at the end of the history contributes 0.
    expect(stats.averageSession!.hours).toBe(0);
});

test('a finished session folds its maps/gamemodes into the running total once the next session starts', () =>
{
    const entries = [
        // Session 1: two maps, two gamemodes, ends when population drops.
        { map: 'cp_badlands', player_count: 20, player_hours: 10, timestamp: BASE_TIMESTAMP },
        { map: 'pl_upward', player_count: 20, player_hours: 10, timestamp: BASE_TIMESTAMP + 1800 },
        { map: 'pl_upward', player_count: 0, player_hours: 0, timestamp: BASE_TIMESTAMP + 3600 },
        // Session 2 starts - session 1's maps/gamemodes are folded into the totals here.
        { map: 'cp_badlands', player_count: 20, player_hours: 10, timestamp: BASE_TIMESTAMP + 5400 },
    ];

    const stats = BasicStats_build(entries);

    expect(stats.averageSession).toBeDefined();
    // sessions = 2; maps folded in = 2 (from session 1 only); gamemodes folded in = 2 (session 1) + 1 (final flush of session 2's "cp").
    expect(stats.averageSession!.maps).toBe(1);
    expect(stats.averageSession!.gamemodes).toBe(1.5);
});

test('low population never starts a session', () =>
{
    const stats = BasicStats_build([
        { map: 'cp_badlands', player_count: 2, player_hours: 1, timestamp: 0 },
        { map: 'cp_badlands', player_count: 3, player_hours: 1.5, timestamp: 1800 },
    ]);

    expect(stats.averageSession).toBeUndefined();
});
