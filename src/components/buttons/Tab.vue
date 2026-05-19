<script setup lang="ts">

const props = defineProps<{
    active?: boolean;
}>();

</script>

<template>
    <button class="tab" :class="{ active }">
        <slot></slot>
    </button>
</template>

<style scoped lang="scss">
.tab {
    background: $tab-inactive-bg;
    min-height: 24px;
    border: $tab-inactive-border;
    color: $tab-inactive-fg;
    padding: 0 8px;

    &.active {
        background: $tab-active-bg;
        min-height: 28px;
        border: $tab-inactive-border;
        color: $tab-active-fg;
    }
}
</style>