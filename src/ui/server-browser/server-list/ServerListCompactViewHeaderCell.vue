<script setup lang="ts">
import { useFiltersStore } from '@/state/filters/useFiltersStore';
import { ServerListColumnOptions as C } from '@/ui/server-browser/server-list/ServerListColumnOptions';
import { px } from '@/utils/misc-utils';
import { useServerBrowserStore } from '@/ui/server-browser/useServerBrowserStore';

const filters = useFiltersStore();
const settings = useServerBrowserStore();

const props = defineProps<{
    col: C;
}>();

const cw = settings.getColumnWidth;

function w(col: C)
{
    const colW = col === C.Players ? cw(C.Players) + cw(C.PlayersOutOf) + cw(C.MaxPlayers) : cw(col);
    if (colW < 0)
        return { flex: -colW };
    else
        return { width: px(colW) };
}

function sortBy(col: C)
{
    if (settings.sortBy === col)
    {
        settings.sortByDesc = !settings.sortByDesc;
    }
    else 
    {
        settings.sortBy = col;
        settings.sortByDesc = col === C.Players;
    }
}

</script>

<template>

    <div class="cell" :style="w(col)" @click="sortBy(col)">
        <slot></slot>
    </div>

</template>

<style scoped lang="scss"></style>