import { useAsyncState } from '@vueuse/core';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { useGeolocationStore } from '@/state/latency/useGeolocationStore';
import { triggerRef, watch } from 'vue';
import { useSettings } from '@/state/settings/useSettings';
import { ServerBrowserDotTFServerInfo_fromObjectOrUndefined } from '@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerInfo_fromObjectOrUndefined';
import { TF2Server_fromServerInfoOrUndefined } from '@/state/servers/tf2-server/TF2Server_fromServerInfo';

export const useServersLoaderStore = defineStore('servers-loader', () =>
{
    const geolocation = useGeolocationStore();

    const { serverBrowserDotTFAllServersUrl } = useSettings('serversLoader', {
        serverBrowserDotTFAllServersUrl: 'https://serverbrowser.tf/api/servers/all?hasUsersPlaying=0&category=all',
    });

    const {
        isLoading,
        error,
        isReady,
        state: list,
        execute,
        executeImmediate,
        then
    } = useAsyncState(
        async () => 
        {
            const allServersJsonUrl = import.meta.env.DEV
                ? (await import('@/dev-data/all-servers.json?url')).default
                : serverBrowserDotTFAllServersUrl.value;

            // await delay(5000);
            // throw new Error('Testing error.');

            const resp = await fetch(allServersJsonUrl);
            if (resp.ok)
            {
                const rawServers = await resp.json();

                if (!Array.isArray(rawServers))
                    throw new Error('Received response was not a JSON array.');

                return rawServers
                    .map(raw => TF2Server_fromServerInfoOrUndefined(
                        ServerBrowserDotTFServerInfo_fromObjectOrUndefined(raw),
                        info => geolocation.estimateLatencyOrUndefined(info.geoip),
                    ))
                    .filter(info => !!info)
                    .map(info => (info));
            }
            else
            {
                const text = await resp.text();
                throw new Error(`Received error response: ${text}`);
            }
        },
        [],
        {
            immediate: true,
            resetOnExecute: false,
            shallow: true,
        }
    );

    geolocation.watchGeolocation(() =>
    {
        for (const s of list.value)
            s.latency = geolocation.estimateLatencyOrUndefined(s.info.geoip);

        triggerRef(list);
    });

    return {
        list,
        isLoading,
        isReady,
        error,
        execute,
        executeImmediate,
        then,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useServersLoaderStore, import.meta.hot));
