<script setup lang="ts">
import type { GamemodeHoursEntry } from '@/ui/server-statistics/gamemode-hours/GamemodeHours_build';
import ServerStatisticsPanel from '@/ui/server-statistics/ServerStatisticsPanel.vue';
import { computed } from 'vue';

const props = defineProps<{
    entries: GamemodeHoursEntry[];
}>();

const SIZE = 160;
const RADIUS = SIZE / 2;
const CENTER = SIZE / 2;

// Evenly spread hues via the golden angle so adjacent gamemode slices never land on similar colors.
const GOLDEN_ANGLE = 137.508;

function colorForIndex(index: number): string
{
    const hue = (index * GOLDEN_ANGLE) % 360;
    return `hsl(${hue.toFixed(1)}deg 55% 55%)`;
}

const totalHours = computed(() => props.entries.reduce((sum, e) => sum + e.hours, 0));

const slices = computed(() =>
{
    const total = totalHours.value;
    if (total <= 0) return [];

    let angle = 0;
    return props.entries.map((entry, index) =>
    {
        const fraction = entry.hours / total;
        const startAngle = angle;
        angle += fraction * 360;
        const endAngle = angle;

        return {
            gamemode: entry.gamemode,
            hours: entry.hours,
            fraction,
            color: colorForIndex(index),
            path: arcPath(startAngle, endAngle),
        };
    });
});

function polarPoint(angleDeg: number): { x: number; y: number; }
{
    const angleRad = (angleDeg - 90) * (Math.PI / 180);
    return {
        x: CENTER + RADIUS * Math.cos(angleRad),
        y: CENTER + RADIUS * Math.sin(angleRad),
    };
}

function arcPath(startAngle: number, endAngle: number): string
{
    // A full-circle single-slice pie can't be drawn as one arc - draw it as two half-arcs instead.
    if (endAngle - startAngle >= 359.999)
    {
        const mid = startAngle + 180;
        return `${arcPath(startAngle, mid)} ${arcPath(mid, endAngle)}`;
    }

    const start = polarPoint(startAngle);
    const end = polarPoint(endAngle);
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

    return `M${CENTER},${CENTER} L${start.x.toFixed(2)},${start.y.toFixed(2)} A${RADIUS},${RADIUS} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)},${end.y.toFixed(2)} Z`;
}

</script>

<template>

    <ServerStatisticsPanel class="sb-gamemode-hours">
        <template #header>Player hours by gamemode</template>

        <div v-if="slices.length === 0" class="sec empty">No gamemode history yet.</div>
        <div v-else class="chart-and-legend">
            <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" class="pie">
                <path v-for="slice in slices" :key="slice.gamemode" :d="slice.path" :fill="slice.color" />
            </svg>
            <div class="legend">
                <div v-for="slice in slices" :key="slice.gamemode" class="legend-item">
                    <span class="swatch" :style="{ background: slice.color }"></span>
                    <span class="label">{{ slice.gamemode }}</span>
                    <span class="value">{{ slice.hours.toFixed(1) }}h ({{ (slice.fraction * 100).toFixed(0) }}%)</span>
                </div>
            </div>
        </div>
    </ServerStatisticsPanel>

</template>

<style scoped lang="scss">
.sec {
    @include font-sec;
    color: $fg-sec;
    font-weight: normal;
}

.empty {
    padding: 4px 0;
}

.chart-and-legend {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 16px;
}

.pie {
    width: 120px;
    height: 120px;
    flex-shrink: 0;
}

.legend {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-height: 160px;
    overflow-y: auto;
    min-width: 0;
}

.legend-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 6px;
    @include font-pri;

    > .label {
    }

    > .value {
        color: $fg-sec;
        white-space: nowrap;
    }
}

.swatch {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 2px;
    flex-shrink: 0;
}
</style>
