<script setup lang="ts">

const props = defineProps<{
    path: string;
}>();

</script>

<template>
    <svg width="24" height="24"
        viewBox="0 0 24 24"
        preserveAspectRatio="xMinYMin meet"
        class="svg-icon">
        <path :d="path" />
    </svg>
</template>

<style scoped lang="scss">
.svg-icon {
    width: $size-icon;
    height: $size-icon;
    flex-shrink: 0;

    > path {
        fill: currentColor;
    }
}
</style>