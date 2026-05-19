<script setup lang="ts">
import DialogWindow from '@/components/dialogs/DialogWindow.vue';
import type { DialogWindow_Result } from '@/components/dialogs/DialogWindow_utils';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import type { FilterPreset } from '@/state/filters/presets/FilterPreset';
import { FilterPreset_isValid } from '@/state/filters/presets/FilterPreset_utils';
import { FilterSetName, type FilterSet } from '@/state/filters/FilterSet';
import ConfirmDialog from '@/ui/misc-dialogs/ConfirmDialog.vue';
import TextInputDialog from '@/ui/misc-dialogs/TextInputDialog.vue';
import PresetsEditorButton from '@/ui/presets-editor/PresetsEditorButton.vue';
import PresetsEditorPresetListItem from '@/ui/presets-editor/PresetsEditorPresetListItem.vue';
import { usePresetsEditorDialogStore } from '@/ui/presets-editor/usePresetsEditorDialogStore';
import { mdiArrowDownThin, mdiArrowUpThin, mdiCheck, mdiChevronDoubleDown, mdiChevronDoubleUp, mdiChevronDown, mdiChevronUp, mdiClipboardOutline, mdiContentCopy, mdiContentDuplicate, mdiPencilOutline, mdiPlay, mdiPlus, mdiStar, mdiStarOutline, mdiTrashCanOutline, mdiTrayArrowDown, mdiTrayArrowUp } from '@mdi/js';
import { createTemplatePromise, DefaultMagicKeysAliasMap, useClipboard, useEventListener, useMagicKeys, whenever, type UseMagicKeysReturn } from '@vueuse/core';
import { logicAnd } from '@vueuse/math';
import { nextTick, onMounted, useTemplateRef, watchEffect, type ComputedRef } from 'vue';

const store = usePresetsEditorDialogStore();

const NameDialog = createTemplatePromise<string | undefined, [title: string, initialValue?: string]>({
    singleton: true,
});

const DeleteDialog = createTemplatePromise<boolean | undefined>({
    singleton: true,
});


function startNewPreset()
{
    NameDialog.start('New preset name')
        .then(name => { if (name) store.newPreset(name); });
}

function startDuplicate()
{
    NameDialog.start('New preset name', store.state?.selectedPreset?.name)
        .then(name => { if (name) store.duplicate(name); });
}

function startRename()
{
    NameDialog.start('Rename preset', store.state?.selectedPreset?.name)
        .then(name => { if (name && store.state?.selectedPreset) store.state.selectedPreset.name = name; });
}

function startDelete()
{
    DeleteDialog.start()
        .then(result =>
        {
            if (result)
                store.del();
        });
}

const clipboard = useClipboard({
    read: true,
});

const startCopyToClipboard = () =>
{
    if (!store.state?.selectedPreset) return;
    const json = store.getJson();
    if (json) clipboard.copy(json);
};

const startPasteFromClipboard = () =>
{
    navigator.clipboard.readText()
        .then(text => paste(text));
};

const dialog = useTemplateRef('dialog');

(() =>
{
    const { ctrl, shift, alt, enter, f2, delete: del, backspace, home, end, up, down, a, d, c, v } = useMagicKeys({
        passive: false,
        aliasMap: {
            ...DefaultMagicKeysAliasMap,
            del: 'delete',
        },
        onEventFired: ev =>
        {
            if (dialog.value?.isTopMost)
                ev.preventDefault();
        },
    });

    function keybind(keys: (ComputedRef<boolean> | undefined)[], action: () => void)
    {
        whenever(logicAnd(() => dialog.value?.isTopMost, ...keys), () => action());
    }

    keybind([alt, a], () => startNewPreset());

    keybind([ctrl, enter], () => store.setAsStartup());
    keybind([f2], () => startRename());

    keybind([del], () => { if (shift?.value || ctrl?.value) store.del(); else startDelete(); });
    keybind([backspace], () => { if (shift?.value || ctrl?.value) store.del(); else startDelete(); });

    keybind([home], () => alt?.value ? store.moveToTop() : store.selectFirst());
    keybind([up], () => alt?.value ? store.moveUp() : store.selectPrevious());
    keybind([down], () => alt?.value ? store.moveDown() : store.selectNext());
    keybind([end], () => alt?.value ? store.moveToBottom() : store.selectLast());

    keybind([ctrl, d], () => startDuplicate());

    keybind([ctrl, c], () => startCopyToClipboard());
    keybind([ctrl, v], () => startPasteFromClipboard());
})();

useEventListener('copy', ev =>
{
    console.log('copy');

    if (!dialog.value?.isTopMost) return;
    const selection = window.getSelection();
    if (selection?.toString().trim()) return;
    startCopyToClipboard();
});

useEventListener('paste', ev =>
{
    console.log('paste');

    if (!dialog.value?.isTopMost) return;
    const text = ev.clipboardData?.getData('text');
    paste(text);
});

function paste(text: string | undefined)
{
    if (!text) return;

    try
    {
        const json = JSON.parse(text);
        if (FilterPreset_isValid(json, store.presets.isValid as (filter: unknown) => filter is FilterSet))
            store.presets.newPreset(json.name, json.filter, store.selectedPresetIndex);
    }
    catch (err)
    {
        console.error(err);
    }
}

function handleDismiss(result: DialogWindow_Result)
{
    if (result) store.activate();

    store.state = undefined;
}

onMounted(() =>
{
    nextTick(() =>
    {
        if (dialog.value)
            dialog.value.$el.focus();
    });
})

</script>

<template>

    <DialogWindow v-if="store.state"
        @dismiss="result => handleDismiss(result)"
        ref="dialog">
        <template #title>
            {{ store.state.openFor === FilterSetName.Server ? 'Server' : 'Map' }} presets
        </template>
        <template #default="{ dismiss }">
            <div class="sb-preset-editor">
                <div class="presets">
                    <PresetsEditorPresetListItem v-for="preset in store.presets.presetList"
                        :preset
                        :selected="preset === store.state.selectedPreset"
                        :startup="preset.id === store.presets.startupPresetId"
                        @click="store.state.selectedPreset = preset" />
                </div>
                <div class="buttons">
                    <div class="button-group">
                        <PresetsEditorButton :icon="mdiPlus" @click="startNewPreset()">
                            New preset
                            <template #shortcut>alt a</template>
                        </PresetsEditorButton>
                    </div>
                    <div class="button-group">
                        <PresetsEditorButton :icon="mdiPlay" @click="dismiss(true)">
                            Use
                            <template #shortcut>enter</template>
                        </PresetsEditorButton>
                        <PresetsEditorButton v-if="store.presets.startupPresetId === store.state.selectedPreset?.id"
                            :icon="mdiStarOutline"
                            @click="store.setAsStartup()">
                            Unset startup
                            <template #shortcut>ctrl + enter</template>
                        </PresetsEditorButton>
                        <PresetsEditorButton v-else
                            :icon="mdiStar"
                            @click="store.setAsStartup()">
                            Set as startup
                            <template #shortcut>ctrl + enter</template>
                        </PresetsEditorButton>
                        <PresetsEditorButton :icon="mdiPencilOutline" @click="startRename()">
                            Rename
                            <template #shortcut>F2</template>
                        </PresetsEditorButton>
                    </div>
                    <div class="button-group">
                        <PresetsEditorButton :icon="mdiTrashCanOutline" @click="startDelete()">
                            Delete
                            <template #shortcut>del/backspace</template>
                        </PresetsEditorButton>
                    </div>
                    <div class="button-group">
                        <PresetsEditorButton :icon="mdiChevronDoubleUp" @click="store.moveToTop()">
                            To top
                            <template #shortcut>alt home</template>
                        </PresetsEditorButton>
                        <PresetsEditorButton :icon="mdiChevronUp" @click="store.moveUp()">
                            Up
                            <template #shortcut>
                                alt
                                <span class="inline-icon">
                                    <SvgIcon :path="mdiArrowUpThin" />
                                </span>
                            </template>
                        </PresetsEditorButton>
                        <PresetsEditorButton :icon="mdiChevronDown" @click="store.moveDown()">
                            Down
                            <template #shortcut>
                                alt
                                <span class="inline-icon">
                                    <SvgIcon :path="mdiArrowDownThin" />
                                </span>
                            </template>
                        </PresetsEditorButton>
                        <PresetsEditorButton :icon="mdiChevronDoubleDown" @click="store.moveToBottom()">
                            To bottom
                            <template #shortcut>alt end</template>
                        </PresetsEditorButton>
                    </div>
                    <div class="button-group">
                        <PresetsEditorButton :icon="mdiContentDuplicate" @click="startDuplicate()">
                            Duplicate
                            <template #shortcut>ctrl d</template>
                        </PresetsEditorButton>
                        <PresetsEditorButton :icon="clipboard.copied.value ? mdiCheck : mdiContentCopy" @click="startCopyToClipboard()">
                            Copy to clipboard
                            <template #shortcut>ctrl c</template>
                        </PresetsEditorButton>
                        <PresetsEditorButton :icon="mdiClipboardOutline" @click="startPasteFromClipboard()">
                            Paste from clipboard
                            <template #shortcut>ctrl v</template>
                        </PresetsEditorButton>
                    </div>
                </div>
            </div>
        </template>
    </DialogWindow>

    <NameDialog v-slot="{ resolve, reject, args: [title, initialValue] }">
        <TextInputDialog
            :initial-value="initialValue"
            @dismiss="result => resolve(result)">
            <template #title>
                {{ title }}
            </template>
        </TextInputDialog>
    </NameDialog>

    <DeleteDialog v-slot="{ resolve, reject }">
        <ConfirmDialog
            @dismiss="result => resolve(result)">
            <template #title>
                Confirm action
            </template>
            <template #default>
                Are you sure you want to delete this preset?
            </template>
        </ConfirmDialog>
    </DeleteDialog>

</template>

<style scoped lang="scss">
.sb-preset-editor {
    display: flex;
    flex-direction: row;
    gap: 4px;

    > .presets {
        border: $field-border;
        background: $field-bg;
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 250px;
    }

    > .buttons {
        display: flex;
        flex-direction: column;
        gap: 4px;

        > .button-group {
            display: flex;
            flex-direction: column;
            border: $border-soft;
        }
    }
}
</style>