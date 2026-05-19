import type { AnticheatOptions } from "@/state/filters/server/enums/AnticheatOptions";
import type { RegionOptions } from "@/state/filters/server/enums/RegionOptions";
import { compare } from "@/utils/compare-helper";

export type ServerFilterSet = Partial<{
    name: string;
    game: string;
    tags: string;

    region: RegionOptions;
    anticheat: AnticheatOptions;

    latencyMin: number;
    latencyMax: number;

    playerLimitMin: number;
    playerLimitMax: number;

    playerCountMin: number;
    playerCountMax: number;

    notFull: boolean;
    hasPlayers: boolean;
    supportsReplays: boolean;
    notPasswordProtected: boolean;
    hasTags: boolean;
}>;

export function ServerFilterSet_createDefault(): ServerFilterSet
{
    return {};
}

export function ServerFilterSet_isValid(value: unknown): value is ServerFilterSet
{
    return true;
}

export function ServerFilterSet_clone(filters: ServerFilterSet): ServerFilterSet
{
    return { ...filters };
}

export function ServerFilterSet_areEqual(a: ServerFilterSet | null | undefined, b: ServerFilterSet | null | undefined): boolean
{
    return compare(a, b)

        .string(x => x.name)
        .string(x => x.game)
        .string(x => x.tags)

        .number(x => x.region)
        .number(x => x.anticheat)

        .number(x => x.latencyMin)
        .number(x => x.latencyMax)

        .number(x => x.playerLimitMin)
        .number(x => x.playerLimitMax)

        .number(x => x.playerCountMin)
        .number(x => x.playerCountMax)

        .boolean(x => x.notFull)
        .boolean(x => x.hasPlayers)
        .boolean(x => x.supportsReplays)
        .boolean(x => x.notPasswordProtected)
        .boolean(x => x.hasTags)
            
        .result;


}