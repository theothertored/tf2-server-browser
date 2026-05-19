<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import { mdiContentSave, mdiPlus } from '@mdi/js';
</script>

<template>
    <header class="sb-filter-panel-header">
        <section>
            <slot></slot>
            <Button variant="outlined"
                :right-icon="mdiContentSave">
                Save changes
            </Button>
            <Button variant="outlined"
                :right-icon="mdiPlus">
                New preset
            </Button>
        </section>
        <slot name="more"></slot>
    </header>
</template>

<style scoped lang="scss">
.sb-filter-panel-header {
    display: flex;
    flex-direction: row;

    :deep(+ main) {
        border-top: $border-soft;
    }

    :deep(> section) {
        display: flex;
        flex-direction: row;
        padding: 8px;
        gap: 4px;

        &:first-child {
            flex: 1;
            max-width: 720px;

            > :first-child {
                flex: 1;

                > .label {
                    @include font-pri-bold;
                }
            }
        }

        + section {
            border-left: $border-soft;
        }
    }

}
</style>