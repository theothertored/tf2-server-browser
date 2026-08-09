<script setup lang="ts">
import ContextMenuItem from '@/ui/server-browser/server-list/context-menu/ContextMenuItem.vue';
import type { ServerListContextMenuProps } from '@/ui/server-browser/server-list/context-menu/ServerListContextMenuProps';
import { useServersStore } from '@/state/filters/useServersStore';
import { pluralize, px } from '@/utils/misc-utils';
import { mdiArrowRight, mdiArrowRightThin, mdiChartLine, mdiCheck, mdiEyeOff, mdiEyeOffOutline, mdiPlay, mdiPowerPlug, mdiStar, mdiStarOutline } from '@mdi/js';
import { OnClickOutside, UseClipboard } from '@vueuse/components';
import { computed } from 'vue';
import Button from '@/components/buttons/Button.vue';
import { useServerStatisticsDialogStore } from '@/ui/server-statistics/useServerStatisticsDialogStore';

const servers = useServersStore();
const serverStatistics = useServerStatisticsDialogStore();

const props = defineProps<ServerListContextMenuProps>();

const emit = defineEmits<{
    'dismiss': [];
}>();

const isFavorite = computed(() => servers.favorites.contains(props.server.info));
const isBlacklisted = computed(() => servers.blacklist.contains(props.server.info));

function openServerStatistics()
{
    serverStatistics.open(props.server);
    emit('dismiss');
}

</script>

<template>
    <div class="sb-context-menu-container">
        <div class="pusher-x" :style="{ 'width': px(props.x) }"></div>
        <div class="col">
            <div class="pusher-y" :style="{ 'height': px(props.y) }"></div>
            <OnClickOutside @trigger="emit('dismiss')">
                <div class="sb-context-menu">
                    <header>
                        <div>
                            <b>{{ server.info.name }}</b>
                        </div>
                        <div>
                            <template v-if="server.latency !== undefined">
                                {{ server.latency }} ping
                                <span class="bullet"></span>
                            </template>
                            {{ server.info.map }}
                            <span class="bullet"></span>
                            {{ server.info.players }}/{{ server.info.maxPlayers }}
                            <template v-if="server.info.bots > 0">
                                <span class="bullet"></span>
                                {{ pluralize(server.info.bots, 'bot') }}
                            </template>
                        </div>
                        <div class="sec">{{ server.info.keywords }}</div>
                        <div class="button-container">
                            <Button @click="servers.connect(server)"
                                :right-icon="mdiPlay">
                                Join!
                            </Button>
                        </div>
                    </header>
                    <section>
                        <div class="row">
                            <ContextMenuItem v-if="isFavorite"
                                :icon="mdiStar"
                                @click="servers.favorites.remove(server.info)">
                                Unfavorite
                            </ContextMenuItem>
                            <ContextMenuItem v-else
                                :icon="mdiStarOutline"
                                @click="servers.favorites.add(server.info)">
                                Mark favorite
                            </ContextMenuItem>
                            <ContextMenuItem v-if="isBlacklisted"
                                :icon="mdiEyeOff"
                                @click="servers.blacklist.remove(server.info)">
                                Unblacklist
                            </ContextMenuItem>
                            <ContextMenuItem v-else
                                :icon="mdiEyeOffOutline"
                                @click="servers.blacklist.add(server.info)">
                                Blacklist
                            </ContextMenuItem>
                        </div>
                    </section>
                    <section>
                        <ContextMenuItem :icon="mdiChartLine"
                            @click="openServerStatistics()">
                            Server statistics
                        </ContextMenuItem>
                    </section>
                    <section class="alternate">
                        <header>Copy to clipboard</header>
                        <template v-for="item in [server.info.server, server.connectCommand, server.steamConnectUrl]">
                            <UseClipboard
                                :source="item"
                                v-slot="{ text, copy, copied }">
                                <ContextMenuItem @click="copy()"
                                    :suffix-icon="copied ? mdiCheck : undefined">
                                    {{ item }}
                                </ContextMenuItem>
                            </UseClipboard>
                        </template>
                    </section>
                </div>
            </OnClickOutside>
        </div>
    </div>
</template>

<style scoped lang="scss">
.sb-context-menu-container {
    display: flex;
    flex-direction: row;
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    z-index: 1;
    overflow: hidden;
    pointer-events: none;

    > .col {
        display: flex;
        flex-direction: column;
        height: 100%;
    }
}

.sb-context-menu {
    display: flex;
    flex-direction: column;
    width: 260px;
    pointer-events: auto;
    background-color: $bg-surface;
    border: $border-soft;
    box-shadow: $context-menu-shadow;

    > header {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 4px;
        word-break: break-word;

        > .sec {
            @include font-sec;
            color: $fg-sec;
        }

        > .button-container {
            display: flex;
            flex-direction: row;

            > .btn {
                width: 100%;
            }
        }
    }

    > section {
        display: flex;
        flex-direction: column;
        border-top: $border-soft;

        > header {
            padding: 4px;
            @include font-sec;
            color: $fg-sec;
            text-transform: uppercase;
        }

        > .row {
            display: flex;
            flex-direction: row;

            > button {
                flex: 1;

                + button {
                    border-left: $border-soft;
                }
            }
        }

        &.alternate {
            > .sb-context-menu-item {
                &:nth-child(2n) {
                    background-color: $bg-row-alternate;
                }
            }
        }
    }
}
</style>