import { FilterPreset_isValid } from "@/state/filters/presets/FilterPreset_utils";
import type { FilterSet } from "@/state/filters/FilterSet";
import type { Serializer } from "@vueuse/core";

export function FilterSet_createSerializer<T extends FilterSet>(isValid: (value: unknown) => value is T, createDefault: () => T): Serializer<T>
{
    return {
        read: rawString =>
        {
            try
            {
                const raw = JSON.parse(rawString);

                if (isValid(raw))
                    return raw;
                else 
                    throw new Error('Expected valid filter.');
            }
            catch (err)
            {
                console.error(err);
                return createDefault();
            }
        },
        write: v => JSON.stringify(v),
    };
}
