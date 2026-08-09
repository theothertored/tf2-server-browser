<script setup lang="ts">
import {
    PlayerCountGraph_weekKeys,
    PlayerCountGraph_weekLabels,
    type PlayerCountGraphOverlay,
    type PlayerCountGraphWeekKey,
} from '@/ui/server-statistics/player-count-graph/PlayerCountGraph_buildWeeklyOverlay';
import ServerStatisticsPanel from '@/ui/server-statistics/ServerStatisticsPanel.vue';
import { useElementSize } from '@vueuse/core';
import { computed, ref, useTemplateRef } from 'vue';

const props = defineProps<{
    overlay: PlayerCountGraphOverlay;
    maxPlayers?: number;
}>();

// Real pixel dimensions of the chart, tracked live - everything below is laid out in actual CSS
// pixels (gridlines/labels as HTML, lines as an SVG sized 1:1 to match). No viewBox scaling, so
// nothing (text least of all) silently shrinks or grows with the container.
const chartArea = useTemplateRef('chartArea');
const { width, height } = useElementSize(chartArea, { width: 720, height: 260 });

const PAD = { top: 16, right: 12, bottom: 40, left: 36 };
const innerWidth = computed(() => Math.max(width.value - PAD.left - PAD.right, 1));
const innerHeight = computed(() => Math.max(height.value - PAD.top - PAD.bottom, 1));

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 60 * 24;
const MINUTES_PER_WEEK = MINUTES_PER_DAY * 7;
const BUCKET_MINUTES = 30;
const HOUR_TICK_INTERVAL = 6;

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Opacity (not hue) distinguishes weeks, oldest = faintest - same idea as the graph on serverbrowser.tf itself.
const OPACITY_BY_KEY: Record<PlayerCountGraphWeekKey, number> = {
    thisWeek: 1,
    lastWeek: 0.55,
    twoWeeksAgo: 0.35,
    threeWeeksAgo: 0.2,
};

const visibleWeekKeys = computed<PlayerCountGraphWeekKey[]>(() =>
    PlayerCountGraph_weekKeys.slice(0, props.overlay.maxWeeksAvailable + 1)
);

function niceMax(value: number): number
{
    const v = Math.max(value, 1);
    const step = v <= 20 ? 5 : v <= 50 ? 10 : v <= 100 ? 20 : 50;
    return Math.ceil(v / step) * step;
}

const yMax = computed(() =>
{
    const dataMax = Math.max(props.overlay.maxPlayerCount, 1);
    const withReference = (props.maxPlayers && props.maxPlayers > dataMax && props.maxPlayers <= dataMax * 1.5 + 5)
        ? props.maxPlayers
        : dataMax;
    return niceMax(withReference);
});

const showReferenceLine = computed(() => !!props.maxPlayers && props.maxPlayers > 0 && props.maxPlayers <= yMax.value);

function xForMinute(minute: number): number
{
    return PAD.left + (minute / MINUTES_PER_WEEK) * innerWidth.value;
}

function yForCount(count: number): number
{
    return PAD.top + innerHeight.value - (count / yMax.value) * innerHeight.value;
}

const yTicks = computed(() =>
{
    const divisions = 4;
    return Array.from({ length: divisions + 1 }, (_, i) =>
    {
        const value = Math.round((yMax.value / divisions) * i);
        return { value, y: yForCount(value) };
    });
});

const xTicks = computed(() => DAY_LABELS.map((label, i) => ({ label, x: xForMinute(i * MINUTES_PER_DAY) })));

// Minor hour ticks/gridlines between day boundaries, e.g. 6/12/18 for each day.
const hourTicks = computed(() =>
{
    const ticks: { hour: number; x: number; }[] = [];
    for (let day = 0; day < 7; day++)
    {
        for (let hour = HOUR_TICK_INTERVAL; hour < 24; hour += HOUR_TICK_INTERVAL)
            ticks.push({ hour, x: xForMinute(day * MINUTES_PER_DAY + hour * MINUTES_PER_HOUR) });
    }
    return ticks;
});

const linesByWeek = computed(() =>
{
    return visibleWeekKeys.value.map(key =>
    {
        const paths: string[] = [];
        let current: string[] = [];

        for (const bucket of props.overlay.buckets)
        {
            const value = bucket[key];
            if (value === undefined)
            {
                if (current.length > 1)
                    paths.push(current.join(' '));
                current = [];
                continue;
            }

            const x = xForMinute(bucket.minutesSinceStartOfWeek);
            const y = yForCount(value);
            current.push(`${current.length === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
        }
        if (current.length > 1)
            paths.push(current.join(' '));

        return { key, label: PlayerCountGraph_weekLabels[key], opacity: OPACITY_BY_KEY[key], paths };
    });
});

// Hover tooltip
const hoveredIndex = ref<number>();
const tooltipPos = ref({ x: 0, y: 0 });

function onPointerMove(ev: PointerEvent)
{
    const el = chartArea.value;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0) return;

    const localX = ev.clientX - rect.left;
    const minute = ((localX - PAD.left) / innerWidth.value) * MINUTES_PER_WEEK;
    const clampedMinute = Math.min(Math.max(minute, 0), MINUTES_PER_WEEK - BUCKET_MINUTES);
    const index = Math.round(clampedMinute / BUCKET_MINUTES);

    if (index < 0 || index >= props.overlay.buckets.length)
    {
        hoveredIndex.value = undefined;
        return;
    }

    hoveredIndex.value = index;
    tooltipPos.value = {
        x: ev.clientX - rect.left,
        y: ev.clientY - rect.top,
    };
}

function onPointerLeave()
{
    hoveredIndex.value = undefined;
}

const hoveredBucket = computed(() => hoveredIndex.value !== undefined ? props.overlay.buckets[hoveredIndex.value] : undefined);

const hoveredX = computed(() => hoveredBucket.value ? xForMinute(hoveredBucket.value.minutesSinceStartOfWeek) : 0);

const hoveredTimeLabel = computed(() =>
{
    const bucket = hoveredBucket.value;
    if (!bucket) return '';

    // 2023-01-01 was a Sunday - used purely as a blank canvas to format a day name + time of day.
    const referenceDate = new Date(2023, 0, 1, 0, 0, 0, 0);
    const date = new Date(referenceDate.getTime() + bucket.minutesSinceStartOfWeek * 60_000);
    return new Intl.DateTimeFormat(undefined, { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(date);
});

const hoveredEntries = computed(() =>
{
    const bucket = hoveredBucket.value;
    if (!bucket) return [];

    return visibleWeekKeys.value
        .filter(key => bucket[key] !== undefined)
        .map(key => ({
            key,
            label: PlayerCountGraph_weekLabels[key],
            opacity: OPACITY_BY_KEY[key],
            value: bucket[key]!,
        }));
});

function px(n: number): string
{
    return `${n}px`;
}

</script>

<template>
    <ServerStatisticsPanel class="sb-player-count-graph">
        <template #header>Player count graph</template>

        <div class="chart-row">
            <div ref="chartArea" class="chart-area">
                <!-- Horizontal gridlines + Y axis labels -->
                <div v-for="tick in yTicks" :key="'hgrid' + tick.value"
                    class="gridline horizontal"
                    :style="{ top: px(tick.y), left: px(PAD.left), width: px(innerWidth) }"></div>
                <div v-for="tick in yTicks" :key="'ylabel' + tick.value"
                    class="axis-label y"
                    :style="{ top: px(tick.y), left: px(PAD.left - 8) }">{{ tick.value }}</div>

                <!-- Minor hour gridlines -->
                <div v-for="tick in hourTicks" :key="'hourgrid' + tick.hour + '-' + tick.x"
                    class="gridline vertical hour"
                    :style="{ left: px(tick.x), top: px(PAD.top), height: px(innerHeight) }"></div>

                <!-- Vertical day gridlines + X labels -->
                <div v-for="tick in xTicks" :key="'daygrid' + tick.label"
                    class="gridline vertical day"
                    :style="{ left: px(tick.x), top: px(PAD.top), height: px(innerHeight) }"></div>
                <div v-for="tick in xTicks" :key="'daylabel' + tick.label"
                    class="axis-label x day"
                    :style="{ left: px(tick.x), top: px(height - PAD.bottom + 10) }">{{ tick.label }}</div>

                <!-- Hour tick marks + labels, sitting between the axis and the day labels -->
                <div v-for="tick in hourTicks" :key="'hourtick' + tick.hour + '-' + tick.x"
                    class="hour-tick-mark"
                    :style="{ left: px(tick.x), top: px(height - PAD.bottom) }"></div>
                <div v-for="tick in hourTicks" :key="'hourlabel' + tick.hour + '-' + tick.x"
                    class="axis-label x hour"
                    :style="{ left: px(tick.x), top: px(height - PAD.bottom + 5) }">{{ tick.hour }}</div>

                <!-- Data lines + reference/hover markers - the only things still drawn as SVG, sized 1:1 to the container so nothing scales unexpectedly -->
                <svg :width="width" :height="height"
                    class="lines-svg"
                    @pointermove="onPointerMove"
                    @pointerleave="onPointerLeave">

                    <!-- Server capacity reference line -->
                    <line v-if="showReferenceLine"
                        :x1="PAD.left" :x2="width - PAD.right"
                        :y1="yForCount(maxPlayers!)" :y2="yForCount(maxPlayers!)"
                        class="reference-line" />

                    <!-- Player count lines, oldest week drawn first so "This week" sits on top -->
                    <g v-for="w in [...linesByWeek].reverse()" :key="w.key" :style="{ opacity: w.opacity }">
                        <path v-for="(d, i) in w.paths" :key="i" :d="d" class="player-count-line" />
                    </g>

                    <!-- Hover marker -->
                    <line v-if="hoveredBucket" :x1="hoveredX" :x2="hoveredX" :y1="PAD.top" :y2="height - PAD.bottom" class="hover-line" />
                </svg>

                <div v-if="hoveredBucket"
                    class="tooltip"
                    :class="{ 'flip-x': tooltipPos.x > width / 2 }"
                    :style="{ left: px(tooltipPos.x), top: px(tooltipPos.y) }">
                    <header>{{ hoveredTimeLabel }}</header>
                    <div v-if="hoveredEntries.length === 0" class="sec">No data</div>
                    <div v-for="entry in hoveredEntries" :key="entry.key" class="row">
                        <span class="swatch" :style="{ opacity: entry.opacity }"></span>
                        <span class="label">{{ entry.label }}</span>
                        <span class="value">{{ entry.value }}</span>
                    </div>
                </div>

                <div v-if="!overlay.hasAnyData" class="empty-overlay sec">
                    No player count history yet for this server.
                </div>
            </div>

            <div class="legend">
                <div v-if="showReferenceLine" class="legend-item">
                    <span class="swatch reference"></span>
                    Max players ({{ maxPlayers }})
                </div>
                <div v-for="w in linesByWeek" :key="w.key" class="legend-item">
                    <span class="swatch" :style="{ opacity: w.opacity }"></span>
                    {{ w.label }}
                </div>
            </div>
        </div>
    </ServerStatisticsPanel>
</template>

<style scoped lang="scss">
.sb-player-count-graph {
    min-width: 720px;
}

.chart-row {
    display: flex;
    flex-direction: row;
    gap: 14px;
    width: 100%;
}

.legend {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    gap: 6px;
    padding-top: 4px;
    @include font-pri;
    color: $fg-sec;

    > .legend-item {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
    }
}

.chart-area {
    position: relative;
    flex: 1;
    min-width: 0;
    width: 100%;
    aspect-ratio: 720 / 260;

    > .gridline {
        position: absolute;
        background: $border-soft-color;

        &.horizontal {
            height: 1px;
        }

        &.vertical {
            width: 1px;

            &.day {
                opacity: 0.5;
            }

            &.hour {
                opacity: 0.2;
            }
        }
    }

    > .hour-tick-mark {
        position: absolute;
        width: 1px;
        height: 5px;
        background: $border-soft-color;
    }

    > .axis-label {
        position: absolute;
        @include font-pri;
        color: $fg-sec;
        white-space: nowrap;

        &.y {
            transform: translate(-100%, -50%);
        }

        &.x {
            transform: translateX(-50%);

            &.hour {
                font-size: $size-font-sec;
                color: $fg-placeholder;
            }
        }
    }

    > .lines-svg {
        position: absolute;
        top: 0;
        left: 0;
        touch-action: none;

        .reference-line {
            stroke: $fg-error;
            stroke-width: 2;
            stroke-dasharray: 5 4;
            opacity: 0.8;
        }

        .player-count-line {
            fill: none;
            stroke: $fg-pri;
            stroke-width: 2.5;
            stroke-linejoin: round;
            stroke-linecap: round;
        }

        .hover-line {
            stroke: $fg-pri;
            stroke-width: 1.5;
            stroke-dasharray: 3 3;
            opacity: 0.7;
        }
    }

    > .empty-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        pointer-events: none;
    }

    > .tooltip {
        position: absolute;
        transform: translate(10px, -100%);
        display: flex;
        flex-direction: column;
        gap: 3px;
        padding: 5px 8px;
        background: $bg-surface;
        border: $border-soft;
        box-shadow: $context-menu-shadow;
        pointer-events: none;
        white-space: nowrap;
        z-index: 1;

        &.flip-x {
            transform: translate(calc(-100% - 10px), -100%);
        }

        > header {
            @include font-pri-bold;
            margin-bottom: 2px;
        }

        > .row {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 6px;
            @include font-pri;

            > .label {
                flex: 1;
                color: $fg-sec;
            }

            > .value {
                font-weight: bold;
            }
        }
    }
}

.swatch {
    display: inline-block;
    width: 12px;
    height: 3px;
    border-radius: 1px;
    background: $fg-pri;
    flex-shrink: 0;

    &.reference {
        background: none;
        border-top: 2px dashed $fg-error;
        opacity: 0.8;
    }
}
</style>
