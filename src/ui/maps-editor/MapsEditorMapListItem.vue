<script setup lang="ts">
import TriStateToggle from '@/components/inputs/TriStateToggle.vue';
import type { MapsEditorStateMap } from '@/ui/maps-editor/useMapsEditorDialogStore';

const props = defineProps<{
    map: MapsEditorStateMap;
    defaultState: boolean;
}>();

</script>

<template>
   <div class="list-item"
        :class="`state-${map.state ?? defaultState}`">
        <div class="state">
            <TriStateToggle v-model="map.state" />
        </div>
        <div class="content">
            <div class="name">
                {{ map.mapName }}
            </div>
            <div class="counts">
                {{ map.serverCount }}
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">

</style>