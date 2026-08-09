<script setup lang="ts">

const props = defineProps<{
    noPadContent?: boolean;
}>();

</script>

<template>

    <div class="sb-server-statistics-panel">
        <header v-if="$slots.header" class="header">
            <slot name="header"></slot>
        </header>
        <main :class="{ 'no-pad': noPadContent }">
            <slot></slot>
        </main>
    </div>

</template>

<style scoped lang="scss">
.sb-server-statistics-panel {
    display: flex;
    flex-direction: column;
    min-height: 0;
    background: $field-bg;
    border: $field-border;

    > header {
        @include font-pri-bold;
        padding: 3px 6px;
        background-color: $btn-weak-bg;
        color: $btn-weak-fg;
        flex-shrink: 0;
    }

    > main {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
        gap: 6px;
        padding: 6px;
        min-width: 0;
        overflow-y: auto;

        &.no-pad {
            padding: 0;
        }
    }
}
</style>
