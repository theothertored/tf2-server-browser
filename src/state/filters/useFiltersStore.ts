import { MapFilterSet_areEqual, MapFilterSet_clone, MapFilterSet_createDefault, MapFilterSet_isValid, type MapFilterSet } from '@/state/filters/map/MapFilterSet';
import { MapFilterSet_Predefined } from '@/state/filters/map/MapFilterSet_Predefined';
import { ServerFilterSet_areEqual, ServerFilterSet_clone, ServerFilterSet_createDefault, ServerFilterSet_isValid, type ServerFilterSet } from '@/state/filters/server/ServerFilterSet';
import { ServerFilterSet_Predefined } from '@/state/filters/server/ServerFilterSet_Predefined';
import { FilterPresetArray_createSerializer } from '@/state/filters/presets/FilterPresetArray_createSerializer';
import { useSettings, useSerializer, StorageSerializers_string, type UseSettingsAdvanced } from '@/state/settings/useSettings';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { computed, reactive, ref, toRaw, watch } from 'vue';
import type { FilterPreset, FilterPreset_Predefined } from '@/state/filters/presets/FilterPreset';
import type { FilterSet } from '@/state/filters/FilterSet';
import { watchDeep, watchImmediate, type Serializer } from '@vueuse/core';
import { StartupFilterOptions } from '@/state/filters/StartupFilterOptions';
import { FilterSet_createSerializer } from '@/state/filters/FilterSet_createSerializer';
import { TextFilter_resolvePhrases } from '@/state/filters/text-filters/TextFilter_resolvePhrases';
import { TextFilter_parsePhrases } from '@/state/filters/text-filters/TextFilter_parsePhrases';
import { TextFilter_Phrase_MatchModeOptions } from '@/state/filters/text-filters/TextFilter_Phrase_MatchModeOptions';

function newPresetId(): string 
{
    return crypto.randomUUID();
}

function useFilters<F extends FilterSet>(
    prefix: 'server' | 'map',
    predefined: FilterPreset_Predefined<F>[],
    isValidFunc: (value: unknown) => value is F,
    cloneFunc: (filters: F) => F,
    areEqualFunc: (a: F | undefined, b: F | undefined) => boolean,
    createDefaultFunc: () => F,
)
{
    const {
        presetList,
        startupPresetId,
        lastUsedPresetId,
        predefinedWritten,
        lastUsedFilter,
        startup,
    } = useSettings(`filters.${prefix}`, {
        presetList: {
            defaultValue: [],
            serializer: FilterPresetArray_createSerializer(isValidFunc),
        },
        lastUsedPresetId: <UseSettingsAdvanced<string | undefined>>{
            serializer: StorageSerializers_string,
            defaultValue: undefined,
        },
        startupPresetId: <UseSettingsAdvanced<string | undefined>>{
            serializer: StorageSerializers_string,
            defaultValue: undefined,
        },
        predefinedWritten: false,
        startup: StartupFilterOptions.RememberLastFilter,
        lastUsedFilter: useSerializer(FilterSet_createSerializer(
            isValidFunc,
            createDefaultFunc,
        )),
    });

    watchImmediate([predefinedWritten, presetList], ([written, list]) =>
    {
        if (!written && list.length === 0)
            writePredefined();
    });

    function writePredefined()
    {
        presetList.value = predefined.map(s => ({
            id: newPresetId(),
            name: s.name,
            filter: cloneFunc(s.filter),
        }));

        predefinedWritten.value = true;
    }

    const activePresetId = ref<string | undefined>(startup.value === StartupFilterOptions.Blank ? undefined : lastUsedPresetId.value);
    watch(activePresetId, id => lastUsedPresetId.value = id);
    const activePreset = computed(() => presetList.value.find(p => p.id === activePresetId.value));

    function newPreset(name: string, filter?: F, index?: number): FilterPreset<F>
    {
        const id = newPresetId();
        const newPreset: FilterPreset<F> = {
            id,
            name,
            filter: filter ?? createDefaultFunc(),
        };
        presetList.value.splice(index ?? presetList.value.length, 0, newPreset);
        activePresetId.value = id;
        return newPreset;
    }

    const startupFilters: F | undefined = startup.value === StartupFilterOptions.RememberLastFilter ? lastUsedFilter.value : activePreset.value?.filter;

    const current = ref<F>(startupFilters ?? createDefaultFunc());

    const isCurrentModified = computed(() => !areEqualFunc(activePreset.value?.filter ?? createDefaultFunc(), current.value));

    function saveToExisting()
    {
        if (activePreset.value)
            activePreset.value.filter = cloneFunc(toRaw(current.value));
    }

    function saveToNew(name: string)
    {
        newPreset(name, cloneFunc(toRaw(current.value)));
    }

    function restoreActive() 
    {
        current.value = cloneFunc(toRaw(activePreset.value?.filter) ?? createDefaultFunc());
    }


    watchDeep(() => activePreset.value?.filter, f => current.value = cloneFunc(toRaw(f) ?? createDefaultFunc()));
    watchDeep(current, f => lastUsedFilter.value = f);

    return reactive({
        presetList,
        startupPresetId,
        writePredefined,
        predefinedWritten,
        newPreset,
        activePreset,
        activePresetId,
        isValid: isValidFunc,
        clone: cloneFunc,
        lastUsedFilter,
        startup,

        saveToExisting,
        saveToNew,
        restoreActive,

        current,
        isCurrentModified,
    });
}

export type UseFiltersResult = ReturnType<typeof useFilters>;

export const useFiltersStore = defineStore('filters', () =>
{
    const server = useFilters(
        'server',
        ServerFilterSet_Predefined,
        ServerFilterSet_isValid,
        ServerFilterSet_clone,
        ServerFilterSet_areEqual,
        ServerFilterSet_createDefault,
    );

    const map = useFilters(
        'map',
        MapFilterSet_Predefined,
        MapFilterSet_isValid,
        MapFilterSet_clone,
        MapFilterSet_areEqual,
        MapFilterSet_createDefault,
    );

    const namePhrases = computed(() => TextFilter_resolvePhrases(
        TextFilter_parsePhrases(server.current.name ?? ''),
        { matchMode: TextFilter_Phrase_MatchModeOptions.Contains },
    ));

    const tagsPhrases = computed(() => TextFilter_resolvePhrases(
        TextFilter_parsePhrases(server.current.tags ?? ''),
        { matchMode: TextFilter_Phrase_MatchModeOptions.Equals },
    ));

    const mapPhrases = computed(() => TextFilter_resolvePhrases(
        TextFilter_parsePhrases(map.current.maps ?? ''),
        { matchMode: TextFilter_Phrase_MatchModeOptions.Contains }
    ));

    return {
        server,
        map,
        namePhrases,
        tagsPhrases,
        mapPhrases,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useFiltersStore, import.meta.hot));
