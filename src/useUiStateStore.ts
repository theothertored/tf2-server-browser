import { useGeolocation } from '@vueuse/core';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref } from 'vue';

export const useUiStateStore = defineStore('ui-state', () =>
{
    const isSettingsDialogOpen = ref(false);
    const isAboutDialogOpen = ref(false);
    const isHowToUseDialogOpen = ref(false);
    const isLatencySetupDialogOpen = ref(false);
        
    return {
        isSettingsDialogOpen,
        isAboutDialogOpen,
        isHowToUseDialogOpen,
        isLatencySetupDialogOpen,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useUiStateStore, import.meta.hot));
