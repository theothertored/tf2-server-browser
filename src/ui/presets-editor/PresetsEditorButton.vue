<script setup lang="ts">
import SvgIcon from '@/components/misc/SvgIcon.vue';

const props = defineProps<{
    icon?: string;
    shortcut?: string;
}>();

</script>

<template>

    <button class="sb-presets-editor-button">
        <SvgIcon v-if="icon" :path="icon"></SvgIcon>
        <slot></slot>
        <div v-if="$slots.shortcut" class="shortcut">
            <slot name="shortcut"></slot>
        </div>
    </button>

</template>

<style scoped lang="scss">
.sb-presets-editor-button {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;
    min-height: 24px;
    padding-left: 4px;
    padding-right: 4px;

    > .shortcut {
        @include font-sec;
        color: $fg-sec;
        margin-left: auto;
    }
}
</style>
