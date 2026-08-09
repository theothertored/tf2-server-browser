<script setup lang="ts">
import type { BasicStats } from '@/ui/server-statistics/basic-stats/BasicStats_build';
import ServerStatisticsPanel from '@/ui/server-statistics/ServerStatisticsPanel.vue';

defineProps<{
    stats: BasicStats;
}>();

</script>

<template>

    <ServerStatisticsPanel class="sb-basic-stats">
        <template #header>Basic stats</template>

        <div class="stats-grid">

            <span class="label">Vanilla maps</span>
            <span class="value">{{ stats.vanillaMaps }}</span>
            <span class="label">Custom maps</span>
            <span class="value">{{ stats.customMaps }}</span>

            <span class="label">Vanilla hours</span>
            <span class="value">{{ stats.vanillaHours.toFixed(1) }}</span>
            <span class="label">Custom hours</span>
            <span class="value">{{ stats.customHours.toFixed(1) }}</span>
        </div>

        <div class="stats-grid">

            <span class="label span-3">Avg maps played per session</span>
            <span class="value">{{ (stats.averageSession?.maps ?? 0).toFixed(1) }}</span>
            <span class="label span-3">Avg gamemodes played per session</span>
            <span class="value">{{ (stats.averageSession?.gamemodes ?? 0).toFixed(1) }}</span>
            <span class="label span-3">Avg hours played per session</span>
            <span class="value">{{ (stats.averageSession?.hours ?? 0).toFixed(1) }}</span>

        </div>

    </ServerStatisticsPanel>

</template>

<style scoped lang="scss">
.stats-grid {
    display: grid;
    gap: 4px 12px;
    grid-template-columns: 1fr auto 1fr auto;

    > .span-3 {
        grid-column: span 3;
    }
    + .stats-grid {
        margin-top: 4px;
    }
}

.label {
    color: $fg-sec;
    @include font-pri;
}

.value {
    font-weight: bold;
    text-align: right;
    @include font-pri;
}
</style>
