import type { FilterPreset } from "@/state/filters/presets/FilterPreset";
import type { FilterSet } from "@/state/filters/FilterSet";
import type { MaybeObject } from "@/utils/type-utils";

export function FilterPreset_isValid<T extends FilterSet = FilterSet>(value: unknown, isFilter: (filter: unknown) => filter is T): value is FilterPreset<T>
{
    if (!value || typeof (value) !== 'object') return false;

    const obj: MaybeObject<FilterPreset> = value;

    return typeof obj.id === 'string'
        && typeof obj.name === 'string'
        && isFilter(obj.filter);
}
