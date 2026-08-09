<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import DialogWindow from '@/components/dialogs/DialogWindow.vue';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import BasicStatsPanel from '@/ui/server-statistics/basic-stats/BasicStatsPanel.vue';
import GamemodeHoursPanel from '@/ui/server-statistics/gamemode-hours/GamemodeHoursPanel.vue';
import MapHoursPanel from '@/ui/server-statistics/map-hours/MapHoursPanel.vue';
import PlayerCountGraphChart from '@/ui/server-statistics/player-count-graph/PlayerCountGraphChart.vue';
import { useServerStatisticsDialogStore } from '@/ui/server-statistics/useServerStatisticsDialogStore';
import { mdiAlert, mdiRefresh } from '@mdi/js';

const store = useServerStatisticsDialogStore();

</script>

<template>

    <DialogWindow v-if="store.isOpen && store.server"
        no-min-width
        no-max-width
        no-pad-main
        @dismiss="store.close()">
        <template #title>
            Server statistics
        </template>

        <template #under-header>
            <div class="server-info">
                <div class="name">{{ store.server.info.name }}</div>
                <div class="sec">{{ store.server.info.server }}</div>
            </div>
        </template>

        <template #default>
            <div class="sb-server-statistics-dialog">

                <template v-if="store.isLoading">
                    <div class="status">Loading player count history...</div>
                </template>

                <template v-else-if="store.error">
                    <div class="status error">
                        <SvgIcon :path="mdiAlert" />
                        Failed to load player count history: {{ store.error instanceof Error ? store.error.message : store.error }}
                    </div>
                    <Button variant="outlined" :right-icon="mdiRefresh" @click="store.retry()">
                        Retry
                    </Button>
                </template>

                <template v-else>
                    <div class="stat-panels">
                        <div class="panel-col">
                            <div class="panel-row">
                                <BasicStatsPanel :stats="store.stats" />
                                <GamemodeHoursPanel :entries="store.gamemodeHours" />
                            </div>
                            <div class="panel-row">
                                <PlayerCountGraphChart :overlay="store.overlay" :max-players="store.server.info.maxPlayers" />
                            </div>
                        </div>
                        <MapHoursPanel :entries="store.mapHours" />
                    </div>
                </template>
            </div>
        </template>
    </DialogWindow>

</template>

<style scoped lang="scss">
.server-info {
    display: flex;
    flex-direction: row;
    align-items: center;
    column-gap: 8px;
    row-gap: 2px;
    padding: 0 8px 8px;
    border-bottom: $border-soft;

    > .name {
        word-break: break-word;
    }
}

.sb-server-statistics-dialog {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 8px;
    gap: 8px;
    min-height: 100px;
    max-height: 100%;
    overflow: hidden;

    > .status {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 6px;
        padding: 8px 4px;

        &.error {
            color: $fg-error;
        }
    }
}

.stat-panels {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    gap: 6px;
    width: 100%;
    max-width: 1280px;
    max-height: 100%;
    min-height: 0;
    flex: 1;

    .panel-row {
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;
        gap: 6px;
        min-height: 0;
    }

    .panel-col {
        display: flex;
        flex-direction: column;
        flex-shrink: 0;
        min-height: 0;
        gap: 6px;
    }


}

@media screen and (max-width: 1079px) {
    .sb-server-statistics-dialog {
        overflow: visible;
    }

    .stat-panels {
        flex-direction: column;

        :deep(.sb-map-hours) {
            flex-shrink: 0;

            .table-scroll {
                overflow-y: hidden;
            }
        }
    }
}

.sb-basic-stats {
    grid-area: basic-stats;
}

.sb-gamemode-hours {
    grid-area: gamemode-hours;
}

.sb-map-hours {
    grid-area: map-hours;
    min-height: 0;
}

.sb-player-count-graph {
    grid-area: player-count-chart;
}

.boxes-row {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 8px;
    align-items: flex-start;
    width: 100%;

    > * {
        flex: 1;
        min-width: 260px;
    }
}

.sec {
    @include font-sec;
    color: $fg-sec;
    font-weight: normal;
}
</style>
