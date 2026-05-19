<script setup lang="ts">
import { RegionOptions, RegionOptions_Names } from '@/state/filters/server/enums/RegionOptions';
import { useFiltersStore, type UseFiltersResult } from '@/state/filters/useFiltersStore';
import { mdiMapMarker } from '@mdi/js';
import { useUiStateStore } from '@/useUiStateStore';
import { useServerBrowserStore } from '@/ui/server-browser/useServerBrowserStore';
import Checkbox from '@/components/inputs/Checkbox.vue';
import ServerBrowserDropdownField from '@/ui/server-browser/fields/ServerBrowserDropdownField.vue';
import ServerBrowserRangeField from '@/ui/server-browser/fields/ServerBrowserRangeField.vue';
import ServerBrowserTextFilterField from '@/ui/server-browser/fields/ServerBrowserTextFilterField.vue';
import ServerBrowserLatencyEnableOverlay from '@/ui/server-browser/fields/ServerBrowserLatencyEnableOverlay.vue';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import ServerBrowserSavePresetField from '@/ui/server-browser/presets/ServerBrowserSavePresetField.vue';
import { ServerFilterSet_clone } from '@/state/filters/server/ServerFilterSet';
import { computed, toRaw, toRef } from 'vue';
import { useGeolocationStore } from '@/state/latency/useGeolocationStore';
import ServerBrowserFilterCheatsheet from '@/ui/server-browser/filters/ServerBrowserFilterCheatsheet.vue';

const geolocation = useGeolocationStore();
const settings = useServerBrowserStore();
const uiState = useUiStateStore();
const filters = useFiltersStore();

const f = computed(() => filters.server.current);

function saveToExisting()
{
    if (filters.server.activePreset)
        filters.server.activePreset.filter = ServerFilterSet_clone(toRaw(filters.server.current));
}

function saveToNew(name: string)
{
    filters.server.newPreset(name, ServerFilterSet_clone(toRaw(filters.server.current)));
}

</script>

<template>
    <div class="sb-server-filters-panel">
        <section class="range-filters">
            <div class="latency-wrapper">
                <ServerBrowserRangeField
                    :disabled="!geolocation.validGeoip"
                    v-model:min="f.latencyMin"
                    v-model:max="f.latencyMax">
                    <div class="clickable" @click="uiState.isLatencySetupDialogOpen = true">
                        <span class="inline-icon">
                            <SvgIcon :path="mdiMapMarker" />
                        </span>
                        <u>Latency</u>
                    </div>
                </ServerBrowserRangeField>
                <ServerBrowserLatencyEnableOverlay />
            </div>
            <ServerBrowserRangeField
                v-model:min="f.playerLimitMin"
                v-model:max="f.playerLimitMax">
                Max players
            </ServerBrowserRangeField>
            <ServerBrowserRangeField
                v-model:min="f.playerCountMin"
                v-model:max="f.playerCountMax">
                Players
            </ServerBrowserRangeField>
            <ServerBrowserDropdownField v-model="f.region"
                :enum-obj="RegionOptions"
                :name-map="RegionOptions_Names"
                class="region">
                Region
            </ServerBrowserDropdownField>
        </section>
        <section class="checkbox-list">
            <Checkbox v-model="f.notFull">Server not full</Checkbox>
            <Checkbox v-model="f.hasPlayers">Has users playing</Checkbox>
            <Checkbox v-model="f.supportsReplays">Supports replays</Checkbox>
            <Checkbox v-model="f.notPasswordProtected">Not password protected</Checkbox>
            <Checkbox v-model="f.hasTags">Tags not empty</Checkbox>
        </section>
        <section class="text-filters">
            <ServerBrowserTextFilterField
                v-model="f.name"
                class="text">
                Name
            </ServerBrowserTextFilterField>
            <ServerBrowserTextFilterField v-if="settings.showGame"
                v-model="f.game"
                class="text">
                Game
            </ServerBrowserTextFilterField>
            <ServerBrowserTextFilterField v-model="f.tags" class="text">
                Tags
            </ServerBrowserTextFilterField>
            <div class="save-buttons">
                <ServerBrowserFilterCheatsheet />
                <ServerBrowserSavePresetField :filters="(filters.server as UseFiltersResult)"></ServerBrowserSavePresetField>
            </div>
        </section>
    </div>
</template>

<style scoped lang="scss">
.sb-server-filters-panel {
    display: grid;
    grid-template-columns: auto auto 1fr;
    align-items: flex-start;
    padding: 8px;
    gap: 16px;
    border-bottom: $border-hard;

    @media screen and (max-width: 1000px) {
        grid-template-columns: auto 1fr;

        > .text-filters {
            grid-column: auto / span 2;
        }
    }

    .row {
        display: flex;
        flex-direction: row;

        &.space-between {
            justify-content: space-between;
        }
    }

    > .row {
        align-items: center;
        justify-content: flex-start;
        gap: 16px;

        > .row {
            gap: 16px;
        }
    }

    .text-filters, .range-filters {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .text-filters {
        align-self: stretch;
        flex: 1;

        &:deep(.sb-field-wrapper.text) {
            > .label {
                min-width: $size-text-labels-width;
                text-align: right;
            }
        }

        .save-buttons {
            display: flex;
            flex-direction: row;
            flex: 1;
            gap: 8px;
            flex-wrap: wrap;
            padding-left: calc($size-text-labels-width + $size-label-field-spacing + 4px);

            > .sb-save-preset {
                margin-left: auto;
                align-self: flex-end;
            }
        }
    }

    .range-filters {
        .latency-wrapper {
            position: relative;
        }

        &:deep(.sb-field-wrapper.range) {
            > .label {
                min-width: $size-range-labels-width;
                text-align: right;
            }
        }

        &:deep(.sb-field-wrapper.region) {
            > .label {
                min-width: $size-range-labels-width;
                margin-right: calc($size-label-field-spacing * 2 + $size-range-prefix-width + $size-range-prefix-spacing);
            }
        }
    }

    .checkbox-list {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 4px;
        padding: 4px 0;
    }
}
</style>