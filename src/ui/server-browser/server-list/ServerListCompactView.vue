<script setup lang="ts">
import { px } from '@/utils/misc-utils';
import { mdiAlert, mdiFilmstrip, mdiLock, mdiShield, mdiStar } from '@mdi/js';
import { ServerListColumnOptions as C } from '@/ui/server-browser/server-list/ServerListColumnOptions';
import { computed, ref, useTemplateRef } from 'vue';
import { useServersStore } from '@/state/filters/useServersStore';
import { useServersLoaderStore } from '@/state/servers/loading/useServersLoaderStore';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import { useServerBrowserStore } from '@/ui/server-browser/useServerBrowserStore';
import ServerListCompactViewHeaderCell from '@/ui/server-browser/server-list/ServerListCompactViewHeaderCell.vue';
import type { TF2Server } from '@/state/servers/tf2-server/TF2Server';
import type { ServerListContextMenuProps } from '@/ui/server-browser/server-list/context-menu/ServerListContextMenuProps';
import ServerListContextMenu from '@/ui/server-browser/server-list/context-menu/ServerListContextMenu.vue';
import { useVirtualizer } from '@tanstack/vue-virtual';
import ServerListCompactViewItem from '@/ui/server-browser/server-list/ServerListCompactViewItem.vue';

const settings = useServerBrowserStore();
const servers = useServersStore();
const serversLoader = useServersLoaderStore();

const containerRef = useTemplateRef('container');
const wrapperRef = useTemplateRef('wrapper');

const virtualizer = useVirtualizer(computed(() => ({
    count: servers.sortedList.length,
    getScrollElement: () => containerRef.value,
    estimateSize: () => 17,
    overscan: 10,
})));

const virtualList = computed(() => virtualizer.value.getVirtualItems());

const contextMenuProps = ref<ServerListContextMenuProps>();

function onServerLeftClick(ev: MouseEvent, server: TF2Server) 
{
    servers.selectedServer = servers.isSelected(server) ? undefined : server;
}

function onServerRightClick(ev: MouseEvent, server: TF2Server) 
{
    servers.selectedServer = server;

    const parent = containerRef.value;
    if (!parent) return;

    const parentBCR = parent.getBoundingClientRect();
    console.log(parentBCR);

    contextMenuProps.value = {
        server,
        x: ev.clientX - parentBCR.left,
        y: ev.clientY - parentBCR.top,
        toTop: false,
        toLeft: false,
    };
}

function onServerDoubleClick(ev: MouseEvent, server: TF2Server)
{
    servers.connect(server);
}

</script>

<template>
    <div class="sb-server-list-compact">

        <header>
            <ServerListCompactViewHeaderCell title="Password protected" :col="C.PasswordProtected" class="icon">
                <SvgIcon :path="mdiLock" />
            </ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell v-if="settings.showAnticheat" title="Anticheat protected" :col="C.Anticheat" class="icon">
                <SvgIcon :path="mdiShield" />
            </ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell title="Supports replays" :col="C.Replays" class="icon">
                <SvgIcon :path="mdiFilmstrip" />
            </ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell title="Favorite" :col="C.Favorite" class="icon">
                <SvgIcon :path="mdiStar" />
            </ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell :col="C.Name">
                Name ({{ servers.filteredList.length }} server{{ servers.filteredList.length === 1 ? '' : 's' }})
            </ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell v-if="settings.showGame" :col="C.Game">Game</ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell :col="C.Players" class="right">Players</ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell :col="C.Bots" class="right">Bots</ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell :col="C.Map">Map</ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell :col="C.Latency" class="right">Latency</ServerListCompactViewHeaderCell>
            <ServerListCompactViewHeaderCell :col="C.Tags">Tags</ServerListCompactViewHeaderCell>
        </header>

        <main>
            <template v-if="serversLoader.error">
                <div class="error" @click="serversLoader.executeImmediate()">
                    <SvgIcon :path="mdiAlert" />
                    Servers failed to load: {{ serversLoader.error }}
                </div>
            </template>
            <template v-else>

                <ServerListContextMenu v-if="contextMenuProps"
                    v-bind="contextMenuProps"
                    @dismiss="contextMenuProps = undefined" />

                <div class="scrolling-container" ref="container"
                    @scroll.passive="if (contextMenuProps) contextMenuProps = undefined;">

                    <div class="virtual-wrapper"
                        :style="{
                            'height': px(virtualizer.getTotalSize()),
                        }"
                        ref="wrapper">

                        <ServerListCompactViewItem v-for="item in virtualList"
                            :key="item.key.toString()"
                            :item
                            :s="servers.sortedList[item.index]!"
                            @click.left="onServerLeftClick($event, servers.sortedList[item.index]!)"
                            @click.right.prevent="onServerRightClick($event, servers.sortedList[item.index]!)"
                            @dblclick="onServerDoubleClick($event, servers.sortedList[item.index]!)" />
                    </div>
                </div>

            </template>
        </main>

    </div>
</template>

<style scoped lang="scss">
.sb-server-list-compact {
    display: flex;
    flex-direction: column;
    background-color: $field-bg;
    min-height: 300px;
    overflow-y: hidden;

    > header {
        display: flex;
        flex-direction: row;
        flex-shrink: 0;
        background-color: $btn-weak-bg;
        color: $btn-weak-fg;
        scrollbar-gutter: stable;
        overflow: hidden;

        > .cell {
            padding-top: 2px;
            padding-bottom: 2px;
            cursor: pointer;
            user-select: none;
        }
    }

    > main {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        position: relative;
        
        > .scrolling-container {
            scrollbar-gutter: stable;
            overflow-y: scroll;
            position: absolute;
            top: 0;
            left: 0;
            bottom: 0;
            right: 0;

            > .virtual-wrapper {
                position: relative;
                overflow: hidden;

                > .row {
                    position: absolute;
                    width: 100%;
                    display: flex;
                    flex-direction: row;
                    cursor: pointer;

                    &.alternate {
                        background: $bg-row-alternate;
                    }

                    &.selected {
                        background: $btn-weak-bg;
                        color: $btn-weak-fg;
                    }
                }
            }
        }

        > .error {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 6px;
            padding: 1px 6px;
            color: $fg-error;
            cursor: pointer;
        }
    }

    :deep(.cell) {
        display: flex;
        flex-direction: row;
        align-items: center;
        flex-grow: 0;
        flex-shrink: 0;
        $icon-size: 12px;
        padding: 1px 6px;
        min-width: 0;
        white-space: nowrap;

        &.icon {
            padding: 1px;
            justify-content: center;
        }

        &.sec {
            color: $fg-sec;
        }

        &.right {
            justify-content: flex-end;
        }

        &.center {
            justify-content: center;
        }

        &.less-pad-left {
            padding-left: 4px;
        }

        &.less-pad-right {
            padding-right: 4px;
        }

        &.placeholder {
            color: $fg-placeholder;
        }

        > .ellipsize {
            text-overflow: ellipsis;
            white-space: nowrap;
            overflow: hidden;
            min-width: 0;
            width: 100%;
        }

        > .tags {
            > .delimiter {
                color: $fg-sec;
            }
        }

        > .svg-icon {
            width: $icon-size;
            height: $icon-size;
        }
    }

}
</style>