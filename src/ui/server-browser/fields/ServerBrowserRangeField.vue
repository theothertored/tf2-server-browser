<script setup lang="ts">
import { useNumberInputAdapter } from '@/utils/vue-utils';

const props = defineProps<{
    disabled?: boolean;
}>();

const min = defineModel<number | undefined>('min');
const max = defineModel<number | undefined>('max');

const minAdapter = useNumberInputAdapter(min);
const maxAdapter = useNumberInputAdapter(max);

</script>

<template>
    <div class="sb-field-wrapper range">
        <div class="label">
            <slot></slot>
        </div>
        <section>
            <div class="prefix">&geq;</div>
            <main class="sb-input number">
                <input type="number" :disabled="disabled" v-model.number="minAdapter">
            </main>
        </section>
        <section>
            <div class="prefix">&leq;</div>
            <main class="sb-input number">
                <input type="number" :disabled="disabled" v-model.number="maxAdapter">
            </main>
        </section>
    </div>
</template>

<style scoped lang="scss">
.sb-field-wrapper.range {
    gap: $size-label-field-spacing;

    > section {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: $size-range-prefix-spacing;

        > .prefix {
            width: $size-range-prefix-width;
        }
    }
}
</style>