import { computed, toValue, type Ref, type WritableComputedRef } from "vue";

export function useNumberInputAdapter(model: Ref<number | undefined>): WritableComputedRef<number | ''>
{
    return computed({
        get: () => model.value ?? '',
        set: v => model.value = v === '' ? undefined : v,
    });
}
