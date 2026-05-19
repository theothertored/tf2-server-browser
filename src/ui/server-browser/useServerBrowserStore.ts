import { StorageSerializers_boolean, StorageSerializers_number, useSettings, type UseSettingsAdvanced } from '@/state/settings/useSettings';
import { ServerListColumnOptions as C, ServerListColumnOptions } from '@/ui/server-browser/server-list/ServerListColumnOptions';
import { ServerBrowserTabOptions } from '@/ui/server-browser/ServerBrowserTabOptions';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref, watch } from 'vue';

export const useServerBrowserStore = defineStore('server-browser', () =>
{
    const {
        rowHeight,
        startupTab,
        lastUsedTab,
        startupFiltersPanelCollapsed,
        lastUsedFiltersPanelCollapsed,
        startupSortBy,
        lastUsedSortBy,
        startupSortByDesc,
        lastUsedSortByDesc,
    } = useSettings('serverBrowser', {
        rowHeight: 17,
        startupTab: <UseSettingsAdvanced<ServerBrowserTabOptions | undefined>>{
            serializer: StorageSerializers_number,
            defaultValue: undefined,
        },
        lastUsedTab: ServerBrowserTabOptions.Internet,

        startupFiltersPanelCollapsed: {
            serializer: StorageSerializers_boolean,
            defaultValue: undefined,
        },
        lastUsedFiltersPanelCollapsed: false,

        startupSortBy: <UseSettingsAdvanced<ServerListColumnOptions | undefined>>{
            serializer: StorageSerializers_number,
            defaultValue: undefined,
        },
        lastUsedSortBy: ServerListColumnOptions.Players,

        startupSortByDesc: {
            serializer: StorageSerializers_boolean,
            defaultValue: undefined,
        },
        lastUsedSortByDesc: false,
    });


    const activeTab = ref(startupTab.value ?? lastUsedTab.value);
    watch(activeTab, t => lastUsedTab.value = t);

    const filtersPanelCollapsed = ref(startupFiltersPanelCollapsed.value ?? lastUsedFiltersPanelCollapsed.value);
    watch(filtersPanelCollapsed, c => lastUsedFiltersPanelCollapsed.value = c);

    const sortBy = ref(startupSortBy.value ?? lastUsedSortBy.value);
    watch(sortBy, s => lastUsedSortBy.value = s);

    const sortByDesc = ref(startupSortByDesc.value ?? lastUsedSortByDesc.value);
    watch(sortByDesc, d => lastUsedSortByDesc.value = d);


    const serverListCompactView = ref(false);
    const showAnticheat = ref(false);
    const showGame = ref(false);

    const columnWidths = ref<Record<C, number>>({
        [C.Favorite]: 16,
        [C.PasswordProtected]: 16,
        [C.Anticheat]: 16,
        [C.Replays]: 16,
        [C.Name]: -1,
        [C.Game]: 48,
        [C.Players]: 28,
        [C.PlayersOutOf]: 4,
        [C.MaxPlayers]: 28,
        [C.Bots]: 40,
        [C.Map]: 191,
        [C.Latency]: 55,
        [C.Tags]: -1,
    });

    function getColumnWidth(col: C): number
    {
        return columnWidths.value[col];
    }

    return {
        rowHeight,
        startupTab,
        lastUsedTab,
        startupFiltersPanelCollapsed,
        lastUsedFiltersPanelCollapsed,
        startupSortBy,
        lastUsedSortBy,
        startupSortByDesc,
        lastUsedSortByDesc,
        
        activeTab,
        filtersPanelCollapsed,
        sortBy,
        sortByDesc,

        serverListCompactView,
        showAnticheat,
        showGame,

        columnWidths,
        getColumnWidth,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useServerBrowserStore, import.meta.hot));
