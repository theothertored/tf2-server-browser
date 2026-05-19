<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import ServerBrowserMapPresetsField from '@/ui/server-browser/presets/ServerBrowserMapPresetsField.vue';
import ServerBrowserServerPresetsField from '@/ui/server-browser/presets/ServerBrowserServerPresetsField.vue';
import ServerBrowserMapFiltersPanel from '@/ui/server-browser/filters/ServerBrowserMapFiltersPanel.vue';
import ServerBrowserServerFiltersPanel from '@/ui/server-browser/filters/ServerBrowserServerFiltersPanel.vue';
import ServerListCompactView from '@/ui/server-browser/server-list/ServerListCompactView.vue';
import { useServersStore } from '@/state/filters/useServersStore';
import type { TF2Server } from '@/state/servers/tf2-server/TF2Server';
import { useServersLoaderStore } from '@/state/servers/loading/useServersLoaderStore';
import { useServerBrowserStore } from '@/ui/server-browser/useServerBrowserStore';
import { mdiChevronDoubleDown, mdiChevronDoubleUp, mdiRefresh, mdiTimerSandEmpty } from '@mdi/js';
import { computed } from 'vue';
import { ServerBrowserTabOptions } from '@/ui/server-browser/ServerBrowserTabOptions';

const settings = useServerBrowserStore();
const servers = useServersStore();
const serversLoader = useServersLoaderStore();

const serverCount = computed(() => servers.filteredList.length);
const allCounts = computed(() => count(serversLoader.list));
const filteredCounts = computed(() => count(servers.filteredList));

function count(l: TF2Server[])
{
    return l.reduce(
        (a, s) =>
        {
            a.players += s.info.players ?? 0;
            a.slots += s.info.maxPlayers;
            return a;
        },
        {
            players: 0,
            slots: 0,
        }
    );
}

</script>

<template>
    <div class="sb-main">

        <header>

            <div v-if="settings.activeTab === ServerBrowserTabOptions.Internet" class="controls">
                <Button v-if="settings.filtersPanelCollapsed"
                    variant="outlined"
                    @click="settings.filtersPanelCollapsed = false"
                    class="collapsed-toggle"
                    :right-icon="mdiChevronDoubleDown">
                    Full filters
                </Button>
                <Button v-else
                    variant="weak"
                    :right-icon="mdiChevronDoubleUp"
                    class="collapsed-toggle"
                    @click="settings.filtersPanelCollapsed = true">
                    Full filters
                </Button>
                <ServerBrowserServerPresetsField class="server-presets" />
                <ServerBrowserMapPresetsField />
            </div>

            <div class="title">
                <div class="loading-indicator" v-if="serversLoader.isLoading">
                    Loading...
                    <SvgIcon :path="mdiTimerSandEmpty" />
                </div>
                <section>
                    <div class="label">Servers:</div>
                    <div class="count">
                        <span title="Matching filter" class="bold">{{ servers.filteredList.length }}</span>
                        <span v-if="settings.activeTab === ServerBrowserTabOptions.Internet && servers.filteredList.length !== serversLoader.list.length"
                            title="All servers"
                            class="sec">
                            / {{ serversLoader.list.length }}</span>
                    </div>
                </section>
                <section>
                    <div class="label">Players:</div>
                    <div>
                        <span title="Matching filter" class="bold">{{ filteredCounts.players }}</span>
                        <span v-if="settings.activeTab === ServerBrowserTabOptions.Internet && filteredCounts.players !== allCounts.players"
                            title="All players"
                            class="sec">
                            / {{ allCounts.players }}</span>
                    </div>
                </section>
                <Button
                    :variant="serversLoader.error ? 'strong' : 'outlined'"
                    :right-icon="mdiRefresh"
                    :disabled="serversLoader.isLoading"
                    @click="serversLoader.executeImmediate()">
                    Reload server list
                </Button>
            </div>

        </header>
        <template v-if="settings.activeTab === ServerBrowserTabOptions.Internet && !settings.filtersPanelCollapsed">
            <ServerBrowserServerFiltersPanel />
            <ServerBrowserMapFiltersPanel />
        </template>
        <ServerListCompactView />
    </div>
</template>

<style scoped lang="scss">
.sb-main {
    display: flex;
    flex-direction: column;
    border: $border-hard;
    min-height: min-content;

    > header {
        display: flex;
        flex-direction: row;
        align-items: center;
        flex-wrap: wrap;
        border-bottom: $border-hard;
        padding: 8px;
        gap: 16px;

        > .title {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 16px;
            margin-left: auto;

            > section {
                display: flex;
                flex-direction: row;
                gap: 8px;

                .bold {
                    @include font-pri-bold;
                }

                .sec {
                    @include font-sec;
                    color: $fg-sec;
                }
            }

        }

        .loading-indicator {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 8px;
            color: $fg-sec;

            > .svg-icon {
                animation: infinite ease-in-out 1s spin;

                @keyframes spin {
                    0% {
                        transform: rotate(0);
                    }

                    100% {
                        transform: rotate(360deg);
                    }
                }
            }

        }

        > .controls {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 16px;
        }
    }

    > .sb-server-list-compact {
        flex: 1;
    }
}
</style>