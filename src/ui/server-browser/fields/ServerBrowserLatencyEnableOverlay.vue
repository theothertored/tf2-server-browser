<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import { useUiStateStore } from '@/useUiStateStore';
import { useGeolocationStore } from '@/state/latency/useGeolocationStore';
import { mdiHelpCircleOutline } from '@mdi/js';

const geolocation = useGeolocationStore();
const uiState = useUiStateStore();

const props = defineProps<{

}>();

</script>

<template>
    <div v-if="!geolocation.validGeoip"
        class="sb-latency-unlock-overlay">
        <Button variant="weak" @click="uiState.isLatencySetupDialogOpen = true">
            Enable
        </Button>
    </div>
</template>

<style scoped lang="scss">
.sb-latency-unlock-overlay {
    position: absolute;
    top: 0;
    left: calc($size-range-labels-width + $size-label-field-spacing * 2 + $size-range-prefix-spacing + $size-range-prefix-width);
    bottom: 0;
    right: 0;
    background: $bg-scrim;
    display: flex;
    flex-direction: row;
    justify-content: center;

    > .btn {
        flex: 1;
    }
}
</style>