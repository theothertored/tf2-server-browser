import type { FilterPreset } from "@/state/filters/presets/FilterPreset";
import { FilterPreset_isValid } from "@/state/filters/presets/FilterPreset_utils";
import type { FilterSet } from "@/state/filters/FilterSet";
import type { Serializer } from "@vueuse/core";

export function FilterPresetArray_createSerializer<T extends FilterSet>(isFilter: (value: unknown) => value is T): Serializer<FilterPreset<T>[]>
{
    return {
        read: rawString =>
        {
            try
            {
                const raw = JSON.parse(rawString);

                if (!Array.isArray(raw))
                    throw new Error('Expected JSON array.');

                return raw.filter(r => FilterPreset_isValid(r, isFilter));
            }
            catch (err)
            {
                console.error(err);
                return [];
            }
        },
        write: v => JSON.stringify(v),
    };
}
