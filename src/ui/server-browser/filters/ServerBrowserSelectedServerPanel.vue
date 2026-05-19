<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import { useServersStore } from '@/state/filters/useServersStore';
import { useClipboard } from '@vueuse/core';

const servers = useServersStore();

const clipboardIpAddress = useClipboard({
    source: () => servers.selectedServer?.info.server ?? '',
});

const clipboardConnectCommand = useClipboard({
    source: () => servers.selectedServer?.connectCommand ?? '',
});

const clipboardSteamConnect = useClipboard({
    source: () => servers.selectedServer?.steamConnectUrl ?? '',
});

function connectToServer()
{
    if (servers.selectedServer)
        window.open(servers.selectedServer.steamConnectUrl, '_blank');
}

</script>

<template>
    <div class="sb-filters-panel">
        <template v-if="servers.selectedServer">
            <section class="flex-1 column">
                <div class="name">
                    <b>{{ servers.selectedServer.info.name }}</b>
                    &mdash;
                    {{ servers.selectedServer.info.map }}
                </div>
                <div class="tags">
                    {{ servers.selectedServer.info.keywords }}
                    &bull;
                    {{ servers.selectedServer.info.server }}
                </div>
            </section>
            <section>
                <div class="label">
                    Copy:
                </div>
                <div class="buttons">
                    <Button variant="weak" @click="clipboardIpAddress.copy()">
                        {{ clipboardIpAddress.copied.value ? 'Copied!' : 'IP address' }}
                    </Button>
                    <Button variant="weak" @click="clipboardConnectCommand.copy()">
                        {{ clipboardConnectCommand.copied.value ? 'Copied!' : 'connect command' }}
                    </Button>
                    <Button variant="weak" @click="clipboardSteamConnect.copy()">
                        {{ clipboardSteamConnect.copied.value ? 'Copied!' : 'steam://connect' }}
                    </Button>
                </div>
            </section>
            <section>
                <Button @click="connectToServer()">
                    Connect
                </Button>
            </section>
        </template>
        <template v-else>
            <div class="placeholder">
                Select a server on the list above to see options, or double-click to connect immediately.
            </div>
        </template>
    </div>
</template>

<style scoped lang="scss">
.sb-filters-panel {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    border: $border-hard;

    > section {
        display: flex;
        flex-direction: row;
        align-items: center;
        padding: 8px;
        gap: 8px;

        &.column {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 2px;

            > .tags {
                @include font-sec;
                color: $fg-sec;
            }
        }

        > .buttons {
            display: flex;
            flex-direction: row;
            gap: 2px;
        }

        + section {
            border-left: $border-soft;
        }
    }

    .placeholder {
        color: $fg-placeholder;
        padding: 8px;
        flex: 1;
        text-align: center;
    }
}
</style>