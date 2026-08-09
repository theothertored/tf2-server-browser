<script setup lang="ts">
import type { MapHoursEntry } from '@/ui/server-statistics/map-hours/MapHours_build';
import ServerStatisticsPanel from '@/ui/server-statistics/ServerStatisticsPanel.vue';

defineProps<{
    entries: MapHoursEntry[];
}>();

</script>

<template>

    <ServerStatisticsPanel
        no-pad-content
        class="sb-map-hours">
        <template #header>Hours by map</template>
        <div v-if="entries.length === 0" class="sec empty">No map history yet.</div>
        <div v-else class="table-scroll">
            <table>
                <thead>
                    <tr>
                        <th>Hours</th>
                        <th>Map</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="entry in entries" :key="entry.map">
                        <td>{{ entry.hours.toFixed(1) }}</td>
                        <td :title="entry.map">{{ entry.map }}</td>
                    </tr>
                </tbody>
            </table>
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

.table-scroll {
    overflow-y: auto;
    overflow-x: hidden;
    min-height: 0;
    max-height: 100%;

    > table {
        width: 100%;
        border-collapse: collapse;
        @include font-pri;

        th, td {
            text-align: left;
            padding: 1px 6px;
        }

        th {
            position: sticky;
            top: 0;
            background: $field-bg;
            color: $fg-sec;
            font-weight: normal;
        }

        td:last-child, th:last-child {
            width: 100%;
            text-align: left;
        }

        td:first-child {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            text-align: right;
        }

        tbody tr:nth-child(odd) {
            background: $bg-row-alternate;
        }
    }
}
</style>
