<script setup lang="ts">
import ServerBrowserPresetsField from '@/ui/server-browser/presets/ServerBrowserPresetsField.vue';
import { useFiltersStore } from '@/state/filters/useFiltersStore';
import { usePresetsEditorDialogStore } from '@/ui/presets-editor/usePresetsEditorDialogStore';
import { FilterSetName } from '@/state/filters/FilterSet';

const presets = useFiltersStore();
const presetsEditor = usePresetsEditorDialogStore();

</script>

<template>
   <ServerBrowserPresetsField
        v-model="presets.server.activePresetId"
        :presets="presets.server.presetList"
        @manage="presetsEditor.openDialog(FilterSetName.Server)">
        Server preset
    </ServerBrowserPresetsField>
</template>

<style scoped lang="scss">

</style>