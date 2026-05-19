<script setup lang="ts">
import SvgIcon from '@/components/misc/SvgIcon.vue';
import type { FilterPreset } from '@/state/filters/presets/FilterPreset';
import { mdiStar } from '@mdi/js';


const props = defineProps<{
    preset: FilterPreset;
    selected?: boolean;
    startup?: boolean;
}>();

</script>

<template>
    <div class="preset-list-item" 
        :class="{ selected }"
        tabindex="0">
        <span class="inline-icon" v-if="startup">
            <SvgIcon :path="mdiStar" />
        </span>
        {{ preset.name }}
    </div>
</template>

<style scoped lang="scss">
.preset-list-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 4px;
    padding: 2px;
    cursor: pointer;

    &:nth-child(2n) {
        background: $bg-row-alternate;
    }

    &.selected {
        background-color: $btn-weak-bg;
    }
}
</style>