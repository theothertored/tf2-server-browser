<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import { useMapsEditorDialogStore } from '@/ui/maps-editor/useMapsEditorDialogStore';
import ServerBrowserTextFilterField from '@/ui/server-browser/fields/ServerBrowserTextFilterField.vue';
import { useFiltersStore, type UseFiltersResult } from '@/state/filters/useFiltersStore';
import { mdiPencil } from '@mdi/js';
import ServerBrowserSavePresetField from '@/ui/server-browser/presets/ServerBrowserSavePresetField.vue';

const filters = useFiltersStore();
const mapsEditor = useMapsEditorDialogStore();

</script>

<template>
    <div class="sb-map-filters">
        <main>
            <ServerBrowserTextFilterField v-model="filters.map.current.maps">
                <span class="maps-label">
                    Maps
                </span>
                <Button variant="outlined"
                    :right-icon="mdiPencil"
                    @click="mapsEditor.open(filters.map.current.maps)">
                    Choose from list
                </Button>
            </ServerBrowserTextFilterField>
            <ServerBrowserSavePresetField :filters="(filters.map as UseFiltersResult)" />
        </main>
    </div>
</template>

<style scoped lang="scss">
.sb-map-filters {
    display: flex;
    flex-direction: column;
    border-bottom: $border-hard;

    .maps-label {
        margin-right: 8px;
    }

    > main {
        display: flex;
        flex-direction: row;
        padding: 8px;
        gap: 16px;

        :deep(> .sb-field-wrapper) {
            flex: 1;
        }
    }
}
</style>