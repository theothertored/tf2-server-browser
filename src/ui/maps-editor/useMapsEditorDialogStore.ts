import { useFiltersStore } from '@/state/filters/useFiltersStore';
import { useServersStore } from '@/state/filters/useServersStore';
import { useServersLoaderStore } from '@/state/servers/loading/useServersLoaderStore';
import { Map_addIfAbsentOrMutateExisting, Map_computeIfAbsent, Map_getAndDelete } from '@/utils/map-utils';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { computed, ref } from 'vue';

export type MapsEditorMapGroupsMap = Map<string, Map<string, number>>;

export type MapsEditorState = {
    searchString: string;
    expandedPrefix: string | undefined;
    groupsSorted: MapsEditorStateMapGroup[];
    additionalItems: string;
};

export type MapsEditorStateMapGroup = {
    state: boolean | undefined;
    prefix: string;
    prefixLowercase: string;
    mapsSorted: MapsEditorStateMap[];
};

export type MapsEditorStateMap = {
    state: boolean | undefined;
    mapName: string;
    mapNameLowercase: string;
    serverCount: number;
};

export const useMapsEditorDialogStore = defineStore('useMapsEditorDialogStore', () =>
{
    const filters = useFiltersStore();
    const servers = useServersStore();
    const serversLoader = useServersLoaderStore();

    const state = ref<MapsEditorState>();

    const isOpen = computed(() => !!state.value);

    function open(mapsString?: string)
    {
        mapsString ??= '';
        initState();
    }

    function initState()
    {
        const g: MapsEditorMapGroupsMap = new Map();

        const mapsSplit = filters.map.current.maps?.split(',') ?? [];

        const prefixToStateMap = new Map<string, boolean>();
        const mapNameToStateMap = new Map<string, boolean>();
        const additionalItems: string[] = [];

        for (const phrase of mapsSplit.map(m => m.trim()).filter(m => !!m))
        {
            const isNegated = phrase.startsWith('-');
            const phraseNoModifier = isNegated ? phrase.substring(1).trimStart() : phrase;
            if (phraseNoModifier.endsWith('_'))
            {
                prefixToStateMap.set(phraseNoModifier.substring(0, phraseNoModifier.length - 1).trimStart(), !isNegated);
            }
            else
            {
                mapNameToStateMap.set(phraseNoModifier, !isNegated);
            }
        }

        for (const s of serversLoader.list)
        {
            const map = s.info.map?.toLocaleLowerCase();
            if (!map) continue;

            const i = map.indexOf('_');
            const prefix = i < 0 ? '' : map.substring(0, i);
            Map_addIfAbsentOrMutateExisting(
                Map_computeIfAbsent(g, prefix.toLocaleLowerCase(), () => new Map<string, number>()),
                map,
                1,
                v => v + 1
            );
        }

        const groupsSorted: MapsEditorStateMapGroup[] = Array.from(g)
            .map(([prefix, maps]) => ({
                state: Map_getAndDelete(prefixToStateMap, prefix),
                prefix,
                prefixLowercase: prefix.toLocaleLowerCase(),
                mapsSorted: Array.from(maps)
                    .map(([mapName, serverCount]) => ({
                        state: Map_getAndDelete(mapNameToStateMap, mapName),
                        mapName: mapName,
                        mapNameLowercase: mapName.toLocaleLowerCase(),
                        serverCount: serverCount,
                    }))
                    .sort((a, b) =>
                        b.serverCount - a.serverCount
                        || a.mapName.localeCompare(b.mapName)
                    ),
            }))
            .sort((a, b) =>
                b.mapsSorted.length - a.mapsSorted.length
                || a.prefix.localeCompare(b.prefix)
            );

        for (const [prefix, state] of prefixToStateMap)
            additionalItems.push(`${stateChar(state)}${prefix}_*`);

        for (const [mapName, state] of mapNameToStateMap)
            additionalItems.push(`${stateChar(state)}${mapName}`);

        state.value = {
            searchString: '',
            expandedPrefix: undefined,
            groupsSorted,
            additionalItems: additionalItems.join(','),
        };
    }

    function resetStates()
    {
        if (!state.value) return;
        for (const g of state.value.groupsSorted)
        {
            g.state = undefined;
            for (const m of g.mapsSorted)
                m.state = undefined;
        }
    }

    const defaultState = computed(() =>
    {
        const anyTrue = !!state.value?.groupsSorted.some(g => g.state === true || g.mapsSorted.some(m => m.state === true));
        return !anyTrue;
    });

    const searchStringLowercase = computed(() => (state.value?.searchString?.trim() ?? '').toLocaleLowerCase());

    function stateChar(state: boolean | undefined)
    {
        return state ? '' : '-';
    }

    function close(save: boolean)
    {

        if (save && state.value) 
        {
            const outputItems = [];

            for (const g of state.value.groupsSorted)
            {
                if (g.state !== undefined)
                    outputItems.push(`${stateChar(g.state)}${g.prefix}_`);

                for (const m of g.mapsSorted)
                    if (m.state !== undefined)
                        outputItems.push(`${stateChar(m.state)}${m.mapName}`);
            }

            filters.map.current.maps = outputItems.join(',');
        }

        state.value = undefined;
    }

    return {
        isOpen,
        open,
        close,
        state,
        defaultState,
        resetStates,
        searchStringLowercase,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useMapsEditorDialogStore, import.meta.hot));
