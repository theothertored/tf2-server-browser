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
        v-model="presets.map.activePresetId"
        :presets="presets.map.presetList"
        @manage="presetsEditor.openDialog(FilterSetName.Map)">
        Map preset
    </ServerBrowserPresetsField>
</template>

<style scoped lang="scss">

</style>