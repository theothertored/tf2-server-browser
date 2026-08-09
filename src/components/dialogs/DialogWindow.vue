<script setup lang="ts">
import IconButton from '@/components/buttons/IconButton.vue';
import type { DialogWindow_Result } from '@/components/dialogs/DialogWindow_utils';
import { useDialogStackManagerStore } from '@/components/dialogs/useDialogStackManagerStore';
import { mdiClose } from '@mdi/js';
import { computed, onMounted, reactive, Teleport } from 'vue';

const stackManager = useDialogStackManagerStore();

const props = defineProps<{
    noPadMain?: boolean;
    noMinWidth?: boolean;
    noMaxWidth?: boolean;
    fillHeight?: boolean;
    positiveDisabled?: boolean;
}>();

const emit = defineEmits<{
    dismiss: [DialogWindow_Result?],
}>();

function dismiss(result?: DialogWindow_Result): void {
    if (!props.positiveDisabled || result !== true)
        emit('dismiss', result);
}

const id = stackManager.register(dismiss);

const slotProps = reactive({
    dismiss,
    positiveDisabled: computed(() => props.positiveDisabled),
    isTopMost: computed(() => stackManager.isTopMost(id)),
});

type SlotProps = typeof slotProps;

const slots = defineSlots<{
    'title': (props: SlotProps) => any,
    'under-header': (props: SlotProps) => any,
    'default': (props: SlotProps) => any,
    'above-footer': (props: SlotProps) => any,
    'footer': (props: SlotProps) => any,
}>();

defineExpose(slotProps);

</script>

<template>
    <Teleport to="body">
        <div class="dialog-container">
            <div class="dialog-window"
                :class="{
                    'flex-1': fillHeight,
                    'max-width': !noMaxWidth,
                    'min-width': !noMinWidth,
                }">
                <header>
                    <div class="title">
                        <slot name="title" v-bind="slotProps"></slot>
                    </div>
                    <div class="controls">
                        <IconButton :icon="mdiClose" @click="dismiss()" />
                    </div>
                </header>
                <slot name="under-header" v-bind="slotProps"></slot>
                <main :class="{ 'no-pad': noPadMain }">
                    <slot v-bind="slotProps"></slot>
                </main>
                <slot name="above-footer" v-bind="slotProps"></slot>
                <footer v-if="$slots.footer">
                    <slot name="footer" v-bind="slotProps"></slot>
                </footer>
            </div>
            <div class="dialog-scrim" @click="dismiss()"></div>
        </div>
    </Teleport>
</template>

<style scoped lang="scss">
.dialog-container {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    z-index: 100;
    padding: 16px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    > .dialog-window {
        display: flex;
        flex-direction: column;
        position: relative;
        z-index: 2;
        background: $bg-surface;
        border-radius: 8px;
        overflow: hidden;
        min-height: 0;
        max-height: 100%;

        &.min-width {
            min-width: 300px;
        }

        &.max-width {
            max-width: 720px;
        }

        > header {
            display: flex;
            flex-direction: row;
            align-items: center;

            > .title {
                flex: 1;
                padding: 8px;
                @include font-pri-bold;
            }

            > .controls {
                padding: 4px;
            }
        }

        > main {
            min-height: 0;
            overflow-y: auto;
            padding: 8px;
            padding-top: 0;
            flex: 1;

            &.no-pad {
                padding: 0;
            }
        }

        > footer {
            display: flex;
            flex-direction: row;
            justify-content: flex-end;
            gap: 2px;
            padding: 8px;
        }
    }

    > .dialog-scrim {
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        right: 0;
        z-index: 1;
        background: $bg-scrim;
    }
}
</style>