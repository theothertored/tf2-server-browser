<script setup lang="ts">
import { useServersStore } from '@/state/filters/useServersStore';
import { ServerBrowserDotTFServerVisibilityOptions } from '@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerInfo';
import { ServerListColumnOptions as C } from '@/ui/server-browser/server-list/ServerListColumnOptions';
import type { TF2Server } from '@/state/servers/tf2-server/TF2Server';
import { useServerBrowserStore } from '@/ui/server-browser/useServerBrowserStore';
import { px } from '@/utils/misc-utils';
import type { VirtualItem } from '@tanstack/vue-virtual';
import { mdiFilmstrip, mdiLock, mdiShield, mdiStar } from '@mdi/js';
import SvgIcon from '@/components/misc/SvgIcon.vue';

const settings = useServerBrowserStore();
const servers = useServersStore();

const cw = settings.getColumnWidth;

function w(col: C)
{
    const colW = cw(col);
    if (colW < 0)
        return { flex: -colW };
    else
        return { width: px(colW) };
}

const props = defineProps<{
    item: VirtualItem;
    s: TF2Server;
}>();

</script>

<template>
   <div 
        class="row"
        :class="{
            'alternate': item.index % 2,
            'selected': servers.isSelected(s),
        }"
        :style="{
            'height': px(item.size),
            'transform': `translateY(${px(item.start)})`,
        }">

        <div class="cell icon" :style="w(C.PasswordProtected)">
            <SvgIcon v-if="s.info.visibility === ServerBrowserDotTFServerVisibilityOptions.PasswordProtected"
                :path="mdiLock"
                title="Password protected" />
        </div>
        <div v-if="settings.showAnticheat" class="cell icon" :style="w(C.Anticheat)">
            <SvgIcon :path="mdiShield"
                title="Anticheat protected" />
        </div>
        <div class="cell icon" :style="w(C.Replays)">
            <SvgIcon v-if="s.supportsReplays"
                :path="mdiFilmstrip"
                title="Supports replays" />
        </div>
        <div class="cell icon" title="Favorite" :style="w(C.Favorite)">
            <SvgIcon v-if="servers.favorites.contains(s.info)" :path="mdiStar" title="Favorite" />
        </div>

        <div class="cell" :title="s.info.name" :style="w(C.Name)">
            <div class="ellipsize">{{ s.info.name }}</div>
        </div>
        <div v-if="settings.showGame" class="cell" :style="w(C.Game)"></div>

        <div class="cell right less-pad-right" :class="{ placeholder: (s.info.players ?? 0) <= 0 }" :style="w(C.Players)">{{ s.info.players }}</div>
        <div class="cell icon sec center" :style="w(C.PlayersOutOf)">/</div>
        <div class="cell right less-pad-left" :style="w(C.MaxPlayers)">{{ s.info.maxPlayers }}</div>

        <div class="cell right" :style="w(C.Bots)">{{ s.info.bots || '' }}</div>
        <div class="cell" :title="s.info.map" :style="w(C.Map)">
            <div class="ellipsize">{{ s.info.map }}</div>
        </div>
        <div class="cell right" :style="w(C.Latency)">
            <span v-if="s.latency !== undefined">{{ s.latency }}</span>
            <span v-else class="placeholder">...</span>
        </div>
        <div class="cell" :title="s.info.keywords" :style="w(C.Tags)">
            <div class="ellipsize tags">
                <template v-for="tag, i in s.tagsSplit">
                    <span class="delimiter" v-if="i > 0">,</span>
                    <span class="tag">{{ tag }}</span>
                </template>

            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">

</style>