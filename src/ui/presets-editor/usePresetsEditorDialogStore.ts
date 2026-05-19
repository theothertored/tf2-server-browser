import type { FilterPreset } from '@/state/filters/presets/FilterPreset';
import { useFiltersStore } from '@/state/filters/useFiltersStore';
import { FilterSetName } from '@/state/filters/FilterSet';
import { clamp } from '@vueuse/core';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { computed, markRaw, ref } from 'vue';

export const usePresetsEditorDialogStore = defineStore('presets-editor-dialog', () =>
{
    const presetsStore = useFiltersStore();

    const state = ref<{
        openFor: FilterSetName;
        selectedPreset: FilterPreset | undefined;
    }>();

    function openDialog(openFor: FilterSetName)
    {
        state.value = {
            openFor,
            selectedPreset: getPresets(openFor).activePreset ?? getPresets(openFor).presetList[0],
        };
    }

    function closeDialog()
    {
        state.value = undefined;
    }


    function getPresets(filterSetName?: FilterSetName)
    {
        return (filterSetName ?? state.value?.openFor ?? FilterSetName.Server) === FilterSetName.Server
            ? presetsStore.server
            : presetsStore.map;
    }

    const presets = computed(() => getPresets(state.value?.openFor ?? FilterSetName.Server));

    const selectedPresetIndex = computed({
        get: () => state.value?.selectedPreset
            ? presets.value.presetList.indexOf(state.value.selectedPreset)
            : -1,
        set: i =>
        {
            if (!state.value) return;
            state.value.selectedPreset = presets.value.presetList[clamp(i, 0, presets.value.presetList.length - 1)];
        }
    });

    function forSelectedPreset<T>(f: (p: FilterPreset, i: number) => T): T | undefined
    {
        const i = selectedPresetIndex.value;
        if (i >= 0) return f(state.value!.selectedPreset!, i);
    }


    const selectFirst = () => forSelectedPreset((p, i) => selectedPresetIndex.value = 0);
    const selectPrevious = () => forSelectedPreset((p, i) => selectedPresetIndex.value = i - 1);
    const selectNext = () => forSelectedPreset((p, i) => selectedPresetIndex.value = i + 1);
    const selectLast = () => forSelectedPreset((p, i) => selectedPresetIndex.value = presets.value.presetList.length - 1);

    const newPreset = (name: string) =>
    {
        const p = presets.value.newPreset(name);
        if (state.value)
            state.value.selectedPreset = p;
    };

    const activate = () => forSelectedPreset(p => presets.value.activePresetId = p.id);

    const setAsStartup = () => forSelectedPreset(p =>
    {
        presets.value.startupPresetId = presets.value.startupPresetId === p.id
            ? undefined
            : p.id;
    });

    const duplicate = (name: string) => forSelectedPreset((p, i) =>
        presets.value.newPreset(name, presets.value.clone(markRaw(p.filter)), i + 1)
    );

    const del = () => forSelectedPreset((p, i) =>
    {
        const wasActive = presets.value.activePreset === p;
        presets.value.presetList.splice(i, 1);

        const newSelectedPreset = presets.value.presetList[clamp(i, 0, presets.value.presetList.length - 1)];

        if (state.value)
            state.value.selectedPreset = newSelectedPreset;

        if (wasActive)
            presets.value.activePresetId = newSelectedPreset?.id;
    });


    function swap<T>(array: T[], i1: number, i2: number)
    {
        [array[i1], array[i2]] = [array[i2]!, array[i1]!];
    }

    const moveToTop = () => forSelectedPreset((p, i) =>
    {
        presets.value.presetList.splice(i, 1);
        presets.value.presetList.unshift(p);
    });

    const moveUp = () => forSelectedPreset((p, i) =>
    {
        if (i - 1 >= 0) swap(
            presets.value.presetList as FilterPreset[],
            i,
            i - 1
        );
    });

    const moveDown = () => forSelectedPreset((p, i) =>
    {
        if (i + 1 < presets.value.presetList.length) swap(
            presets.value.presetList as FilterPreset[],
            i,
            i + 1
        );
    });

    const moveToBottom = () => forSelectedPreset((p, i) => 
    {
        presets.value.presetList.splice(i, 1);
        presets.value.presetList.push(p);
    });


    const getJson = () => forSelectedPreset(p => JSON.stringify(p));

    return {
        state,
        openDialog,
        closeDialog,

        presets,
        
        selectedPresetIndex,

        newPreset,
        activate,
        setAsStartup,
        duplicate,
        del,
        moveToTop,
        moveUp,
        moveDown,
        moveToBottom,

        selectFirst,
        selectPrevious,
        selectNext,
        selectLast,

        getJson,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(usePresetsEditorDialogStore, import.meta.hot));
