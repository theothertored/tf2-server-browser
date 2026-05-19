<script setup lang="ts">
import { useUiStateStore } from '@/useUiStateStore';
import DialogWindow from '@/components/dialogs/DialogWindow.vue';
import ServerBrowserDropdownField from '@/ui/server-browser/fields/ServerBrowserDropdownField.vue';
import { ServerBrowserTabOptions, ServerBrowserTabOptions_Names } from '@/ui/server-browser/ServerBrowserTabOptions';
import FieldWrapper from '@/components/inputs/FieldWrapper.vue';
import { mdiMenuDown, mdiNuke, mdiRestore } from '@mdi/js';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import { StartupFilterOptions, StartupFilterOptions_Names } from '@/state/filters/StartupFilterOptions';
import Button from '@/components/buttons/Button.vue';
import { createTemplatePromise } from '@vueuse/core';
import { Settings_deleteAll } from '@/state/settings/useSettings';
import ConfirmDialog from '@/ui/misc-dialogs/ConfirmDialog.vue';
import { useFiltersStore } from '@/state/filters/useFiltersStore';
import { ServerListColumnOptions, ServerListColumnOptions_Names } from '@/ui/server-browser/server-list/ServerListColumnOptions';
import { useServerBrowserStore } from '@/ui/server-browser/useServerBrowserStore';

const uiState = useUiStateStore();
const serverBrowser = useServerBrowserStore();
const presets = useFiltersStore();


const ResetPresetsDialog = createTemplatePromise<boolean | undefined>({
    singleton: true,
});

function startResetServerPresets()
{
    ResetPresetsDialog.start()
        .then(result =>
        {
            if (result)
            {
                presets.server.writePredefined();
                presets.server.activePresetId = undefined;
            }
        });
}

function startResetMapPresets()
{
    ResetPresetsDialog.start()
        .then(result =>
        {
            if (result)
            {
                presets.map.writePredefined();
                presets.map.activePresetId = undefined;
            }
        });
}


const ResetAllDialog = createTemplatePromise<boolean | undefined>({
    singleton: true,
});

function startResetAll()
{
    ResetAllDialog.start()
        .then(result =>
        {
            if (result)
            {
                Settings_deleteAll();
                presets.server.writePredefined();
                presets.server.activePresetId = undefined;
                presets.map.writePredefined();
                presets.map.activePresetId = undefined;
            }
        });
}


</script>

<template>

    <DialogWindow v-if="uiState.isSettingsDialogOpen"
        @dismiss="uiState.isSettingsDialogOpen = false"
        :no-pad-main="true">
        <template #title>
            Settings
        </template>
        <template #default>

            <section>
                <header>
                    Startup:
                </header>
                <main>

                    <ServerBrowserDropdownField
                        default-option-text="<Last used>"
                        :enum-obj="ServerBrowserTabOptions"
                        :name-map="ServerBrowserTabOptions_Names"
                        v-model="serverBrowser.startupTab">
                        Open on tab
                    </ServerBrowserDropdownField>

                    <FieldWrapper>
                        <template #label>
                            Full filters panel
                        </template>
                        <template #default>
                            <SvgIcon :path="mdiMenuDown" class="suffix" />
                            <select v-model="serverBrowser.startupFiltersPanelCollapsed"
                                :class="{ 'empty': serverBrowser.startupFiltersPanelCollapsed === undefined }">
                                <option :value="undefined">&lt;Last state&gt;</option>
                                <option :value="true">Collapsed</option>
                                <option :value="false">Expanded</option>
                            </select>
                        </template>
                    </FieldWrapper>

                    <ServerBrowserDropdownField
                        default-option-text="<Last used>"
                        :enum-obj="ServerListColumnOptions"
                        :name-map="ServerListColumnOptions_Names"
                        :filter="c => c !== ServerListColumnOptions.PlayersOutOf && c !== ServerListColumnOptions.MaxPlayers"
                        v-model="serverBrowser.startupSortBy">
                        Sort by
                    </ServerBrowserDropdownField>

                    <FieldWrapper>
                        <template #label>
                            Sort direction
                        </template>
                        <template #default>
                            <SvgIcon :path="mdiMenuDown" class="suffix" />
                            <select v-model="serverBrowser.startupSortByDesc"
                                :class="{ 'empty': serverBrowser.startupSortByDesc === undefined }">
                                <option :value="undefined">&lt;Last used&gt;</option>
                                <option :value="false">Ascending</option>
                                <option :value="true">Descending</option>
                            </select>
                        </template>
                    </FieldWrapper>
                </main>
            </section>

            <section>

                <header>
                    If startup filter preset is not set, start on:
                </header>

                <ServerBrowserDropdownField
                    default-option-text=""
                    :enum-obj="StartupFilterOptions"
                    :name-map="StartupFilterOptions_Names"
                    v-model="presets.map.startup">
                    Server
                </ServerBrowserDropdownField>

                <ServerBrowserDropdownField
                    default-option-text=""
                    :enum-obj="StartupFilterOptions"
                    :name-map="StartupFilterOptions_Names"
                    v-model="presets.map.startup">
                    Map
                </ServerBrowserDropdownField>

            </section>

            <section class="danger-zone">
                <Button variant="outlined" @click="startResetServerPresets()" :right-icon="mdiRestore">
                    Reset server filter presets to default
                </Button>
                <Button variant="outlined" @click="startResetMapPresets()" :right-icon="mdiRestore">
                    Reset map filter presets to default
                </Button>
                <Button variant="outlined" @click="startResetAll()" :right-icon="mdiNuke">
                    Reset everything
                </Button>
            </section>

        </template>
    </DialogWindow>

    <ResetPresetsDialog v-slot="{ resolve, reject }">
        <ConfirmDialog
            @dismiss="result => resolve(result)">
            <template #title>
                Confirm action
            </template>
            <template #default>
                All custom filter presets will be lost forever.
            </template>
        </ConfirmDialog>
    </ResetPresetsDialog>

    <ResetAllDialog v-slot="{ resolve, reject }">
        <ConfirmDialog
            @dismiss="result => resolve(result)">
            <template #title>
                Confirm action
            </template>
            <template #default>
                Everything, including your settings, location, favorites, blacklisted servers and all filter presets will be lost forever.
            </template>
        </ConfirmDialog>
    </ResetAllDialog>

</template>

<style scoped lang="scss">
section {
    display: flex;
    flex-direction: column;
    padding: 8px;
    border-top: $border-soft;
    gap: 8px;
}

.danger-zone {
    color: $fg-error;
    text-align: right;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
}
</style>