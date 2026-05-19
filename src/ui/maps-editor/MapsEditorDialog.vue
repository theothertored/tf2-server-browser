<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import IconButton from '@/components/buttons/IconButton.vue';
import FieldWrapper from '@/components/inputs/FieldWrapper.vue';
import TriStateToggle from '@/components/inputs/TriStateToggle.vue';
import DialogWindow from '@/components/dialogs/DialogWindow.vue';
import MapsEditorMapGroup from '@/ui/maps-editor/MapsEditorMapGroup.vue';
import { useMapsEditorDialogStore } from '@/ui/maps-editor/useMapsEditorDialogStore';
import { mdiCheck, mdiEraser } from '@mdi/js';
import { useTextareaAutosize } from '@vueuse/core';
import { computed, useTemplateRef } from 'vue';

const store = useMapsEditorDialogStore();

const textarea = useTemplateRef('textarea');

const textareaInput = computed({
    get: () => store.state?.additionalItems ?? '',
    set: v =>
    {
        if (store.state)
            store.state.additionalItems = v;
    }
});

useTextareaAutosize({
    element: textarea,
    input: computed({
        get: () => store.state?.additionalItems ?? '',
        set: v =>
        {
            if (store.state)
                store.state.additionalItems = v.replaceAll(/\r\n|\r|\n/g, ',');
        },
    }),
});

</script>

<template>

    <DialogWindow v-if="store.state"
        :no-pad-main="true"
        :fill-height="true"
        @dismiss="store.close($event === true)">
        <template #title>
            Map selector
        </template>
        <template #under-header>
            <div class="searchbar">
                <FieldWrapper>
                    <template #label>
                        Search
                    </template>
                    <template #default>
                        <input v-model="store.state.searchString" />
                    </template>
                </FieldWrapper>
                <IconButton :icon="mdiEraser"
                    :disabled="!store.state.searchString"
                    @click="store.state.searchString = ''" />
            </div>
        </template>
        <template #default>
            <div class="sb-map-selector">
                <header>
                    <div class="row sec">
                        Grayed map/group = filtered out.
                    </div>
                </header>
                <MapsEditorMapGroup v-for="g in store.state.groupsSorted" :group="g" />
            </div>
        </template>
        <template #above-footer>
            <div class="additional-items">
                <label class="sec">
                    Additional items
                </label>
                <div class="sb-input">
                    <textarea v-model="store.state.additionalItems" ref="textarea" @keydown.enter.prevent=""></textarea>
                </div>
            </div>
        </template>
        <template #footer="{ dismiss }">
            <Button variant="outlined"
                :right-icon="mdiEraser"
                @click="store.resetStates()"
                style="margin-right: auto;">
                Reset all
            </Button>
            <Button variant="outlined"
                @click="dismiss()">
                Cancel
            </Button>
            <Button variant="weak"
                :right-icon="mdiCheck"
                @click="dismiss(true)">
                Ok
            </Button>
        </template>
    </DialogWindow>

</template>

<style scoped lang="scss">
.sb-map-selector {
    min-width: 400px;

    > header {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 8px;

        > .row {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 4px;
        }
    }

    :deep(section) {
        display: flex;
        flex-direction: column;
        border-top: $border-hard;
    }

    :deep(.list-item) {
        display: flex;
        flex-direction: row;
        align-items: center;
        padding: 1px 8px;

        &.state-false {
            color: $fg-sec;
        }

        &.column {
            flex-direction: column;
            align-items: flex-start;
            height: auto;

            > .row {
                display: flex;
                flex-direction: row;
                width: 100%;

                &.sec {
                    padding: 2px;
                    padding-left: 3 * 18px + 2px + 8px;
                }
            }
        }

        .content {
            display: flex;
            flex-direction: row;
            align-items: center;
            flex: 1;
            gap: 4px;
            cursor: pointer;

            > .name {
                flex: 1;
            }

            > .expand {
                display: flex;
                flex-direction: column;
                margin-left: 4px;
            }
        }

        > header {}

        > main {
            > .list-item {
                &:nth-child(2n) {
                    background-color: $bg-row-alternate;
                }
            }
        }
    }

    :deep(.state) {
        margin-right: 8px;
    }

    :deep(.counts) {
        @include font-sec;
        color: $fg-sec;
    }

    :deep(.sec) {
        @include font-sec;
        color: $fg-sec;
    }

    :deep(.row) {
        display: flex;
        flex-direction: row;
    }
}

.searchbar {
    display: flex;
    flex-direction: row;
    gap: 2px;
    padding: 0 8px;
    padding-bottom: 4px;
    border-bottom: $border-soft;

    > .sb-field-wrapper {
        flex: 1;
    }
}

.additional-items {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 2px 8px;
    padding-top: 4px;
    border-top: $border-soft;

    > label {
        @include font-sec;
        color: $fg-sec;
        padding: 0 2px;
    }

}
</style>