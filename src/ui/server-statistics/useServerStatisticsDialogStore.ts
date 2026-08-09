import { ServerBrowserDotTFServerDetail_fromObjectOrUndefined } from '@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerDetail_fromObjectOrUndefined';
import type { ServerBrowserDotTFServerDetail } from '@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerDetail';
import type { TF2Server } from '@/state/servers/tf2-server/TF2Server';
import { useSettings } from '@/state/settings/useSettings';
import { BasicStats_build } from '@/ui/server-statistics/basic-stats/BasicStats_build';
import { GamemodeHours_build } from '@/ui/server-statistics/gamemode-hours/GamemodeHours_build';
import { MapHours_build } from '@/ui/server-statistics/map-hours/MapHours_build';
import { PlayerCountGraph_buildWeeklyOverlay } from '@/ui/server-statistics/player-count-graph/PlayerCountGraph_buildWeeklyOverlay';
import { useAsyncState } from '@vueuse/core';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { computed, ref } from 'vue';

export const useServerStatisticsDialogStore = defineStore('useServerStatisticsDialogStore', () =>
{
    // Settings key kept as "playerCountGraph" (the feature's original name) so existing
    // user-configured API base URLs aren't silently reset by this rename.
    const { apiBaseUrl } = useSettings('playerCountGraph', {
        apiBaseUrl: 'https://serverbrowser.tf',
    });

    const server = ref<TF2Server>();

    const isOpen = computed(() => !!server.value);

    const {
        state: detail,
        isLoading,
        error,
        execute,
    } = useAsyncState<ServerBrowserDotTFServerDetail | undefined>(
        async () =>
        {
            const s = server.value;
            if (!s) return undefined;

            const baseUrl = apiBaseUrl.value.replace(/\/+$/, '');
            const resp = await fetch(`${baseUrl}/api/server-details-v2/${s.info.server}`);

            if (!resp.ok)
            {
                const text = await resp.text();
                throw new Error(text || `Received error response: ${resp.status} ${resp.statusText}`);
            }

            const raw = await resp.json();
            const parsed = ServerBrowserDotTFServerDetail_fromObjectOrUndefined(raw);
            if (!parsed)
                throw new Error('Received an unexpected response shape from the server details API.');

            return parsed;
        },
        undefined,
        {
            immediate: false,
            resetOnExecute: true,
            shallow: true,
        },
    );

    const overlay = computed(() => PlayerCountGraph_buildWeeklyOverlay(detail.value?.playerCounts ?? []));
    const stats = computed(() => BasicStats_build(detail.value?.playerCounts ?? []));
    const mapHours = computed(() => MapHours_build(detail.value?.playerCounts ?? []));
    const gamemodeHours = computed(() => GamemodeHours_build(detail.value?.playerCounts ?? []));

    function open(s: TF2Server)
    {
        server.value = s;
        execute();
    }

    function close()
    {
        server.value = undefined;
    }

    return {
        server,
        isOpen,
        detail,
        isLoading,
        error,
        overlay,
        stats,
        mapHours,
        gamemodeHours,
        open,
        close,
        retry: execute,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useServerStatisticsDialogStore, import.meta.hot));
