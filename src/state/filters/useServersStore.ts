import { checkMapFilter } from '@/state/filters/map/checkMapFilter';
import { checkServerFilter } from '@/state/filters/server/checkServerFilter';
import { useFiltersStore } from '@/state/filters/useFiltersStore';
import type { TF2Server } from '@/state/servers/tf2-server/TF2Server';
import { useServersLoaderStore } from '@/state/servers/loading/useServersLoaderStore';
import { Array_sortByNumber, Array_sortByString } from '@/utils/array-utils';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { computed, reactive, ref, watch } from 'vue';
import { ServerListColumnOptions as C } from '@/ui/server-browser/server-list/ServerListColumnOptions';
import { useServerBrowserStore } from '@/ui/server-browser/useServerBrowserStore';
import type { ServerBrowserDotTFServerInfo } from '@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerInfo';
import { ServerBrowserTabOptions } from '@/ui/server-browser/ServerBrowserTabOptions';
import { useGeolocationStore } from '@/state/latency/useGeolocationStore';
import { useSettings, type UseSettingsAdvanced } from '@/state/settings/useSettings';
import { ServerBrowserDotTFServerInfo_fromObjectOrUndefined } from '@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerInfo_fromObjectOrUndefined';
import { TF2Server_fromServerInfoOrUndefined } from '@/state/servers/tf2-server/TF2Server_fromServerInfo';


function getServerKey(s: ServerBrowserDotTFServerInfo): string
{
    return s.server;
}

export function useServerSublist(
    name: 'favorites' | 'blacklist',
) 
{
    const serversLoader = useServersLoaderStore();
    const geolocation = useGeolocationStore();

    const { keyToInfoMap } = useSettings(name, {
        keyToInfoMap: <UseSettingsAdvanced<Map<string, ServerBrowserDotTFServerInfo>>>{
            serializer: {
                read: raw =>
                {
                    try
                    {
                        const maybeArray = JSON.parse(raw);

                        if (!Array.isArray(maybeArray))
                            throw new Error('Expected array.');

                        const map = new Map<string, ServerBrowserDotTFServerInfo>();

                        for (const item of maybeArray)
                        {
                            if (
                                Array.isArray(item)
                                && item.length === 2
                                && typeof item[0] === 'string'
                            )
                            {
                                const info = ServerBrowserDotTFServerInfo_fromObjectOrUndefined(item[1]);
                                if (info) 
                                {
                                    info.players = undefined;
                                    map.set(item[0], info);
                                }
                            }
                        }

                        return map;
                    }
                    catch (err)
                    {
                        console.error(err);
                        return new Map();
                    }
                },
                write: m => JSON.stringify(Array.from(m.entries()))
            },
            defaultValue: new Map(),
        }
    });

    const list = computed(() => Array.from(keyToInfoMap.value.values())
        .map(info => TF2Server_fromServerInfoOrUndefined(
            info,
            info => info.players === undefined ? undefined : geolocation.estimateLatencyOrUndefined(info.geoip),
        ))
    );

    function contains(s: ServerBrowserDotTFServerInfo): boolean
    {
        const key = getServerKey(s);
        if (!key) return false;
        return keyToInfoMap.value.has(key);
    };

    function toggle(s: ServerBrowserDotTFServerInfo, force?: boolean): boolean
    {
        if (force ?? !contains(s))
        {
            add(s);
            return true;
        }
        else 
        {
            remove(s);
            return false;
        }
    }

    function add(s: ServerBrowserDotTFServerInfo): void
    {
        const key = getServerKey(s);
        keyToInfoMap.value.set(key, s);
    }

    function remove(s: ServerBrowserDotTFServerInfo)
    {
        const key = getServerKey(s);
        keyToInfoMap.value.delete(key);
    }

    watch(() => serversLoader.list, list =>
    {
        for (const s of list)
            if (contains(s.info)) add(s.info);
    });

    return reactive({
        list,
        contains,
        toggle,
        add,
        remove,
    });
}

export const useServersStore = defineStore('servers', () =>
{
    const serversLoader = useServersLoaderStore();
    const filters = useFiltersStore();
    const settings = useServerBrowserStore();

    const favorites = useServerSublist('favorites');
    const blacklist = useServerSublist('blacklist');

    const filteredList = computed<TF2Server[]>(() =>
    {
        if (settings.activeTab === ServerBrowserTabOptions.Internet)
        {
            return serversLoader.list.filter(s =>
                !blacklist.contains(s.info)
                && checkServerFilter(s, filters.server.current, filters.namePhrases, filters.tagsPhrases)
                && checkMapFilter(s, filters.map.current, filters.mapPhrases)
            );
        }
        else if (settings.activeTab === ServerBrowserTabOptions.Favorites)
        {
            return favorites.list;
        }
        else if (settings.activeTab === ServerBrowserTabOptions.BlacklistedServers)
        {
            return blacklist.list;
        }
        else
            return [];
    });

    const sortedList = computed(() =>
    {
        let f: (a: TF2Server[]) => TF2Server[];

        switch (settings.sortBy)
        {
            case C.Favorite: f = a => Array_sortByNumber(a, settings.sortByDesc, s => favorites.contains(s.info) ? 1 : 0); break;
            case C.PasswordProtected: f = a => Array_sortByNumber(a, settings.sortByDesc, s => s.info.visibility); break;
            // case C.Anticheat: f = a => Array_sortByNumber(a, settings.sortByDesc, s => s.info. ? 1 : 0); break;
            case C.Replays: f = a => Array_sortByNumber(a, settings.sortByDesc, s => s.supportsReplays ? 1 : 0); break;
            // case C.Game: f = a => Array_sortByString(a, settings.sortByDesc, s => s.info.game); break;
            case C.Players: f = a => Array_sortByNumber(a, settings.sortByDesc, s => s.info.players ?? 0); break;
            // case C.PlayersOutOf: f = a => Array_sortByNumber(a, settings.sortByDesc, s => s.info.playersOutOf); break;
            case C.MaxPlayers: f = a => Array_sortByNumber(a, settings.sortByDesc, s => s.info.maxPlayers); break;
            case C.Bots: f = a => Array_sortByNumber(a, settings.sortByDesc, s => s.info.bots); break;
            case C.Map: f = a => Array_sortByString(a, settings.sortByDesc, s => s.info.map); break;
            case C.Latency: f = a => Array_sortByNumber(a, settings.sortByDesc, s => s.latency ?? Infinity); break;
            case C.Tags: f = a => Array_sortByString(a, settings.sortByDesc, s => s.info.keywords); break;
            default: f = a => Array_sortByString(a, settings.sortByDesc, s => s.info.name); break;
        }

        return f(filteredList.value.slice());
    });


    const selectedServer = ref<TF2Server>();
    function isSelected(s: TF2Server): boolean
    {
        return selectedServer.value?.info.server === s.info.server;
    }


    function connect(server: TF2Server): void
    {
        window.open(server.steamConnectUrl, '_blank');
    }


    return {
        favorites,
        blacklist,

        filteredList,
        sortedList,

        selectedServer,
        isSelected,

        connect,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useServersStore, import.meta.hot));
