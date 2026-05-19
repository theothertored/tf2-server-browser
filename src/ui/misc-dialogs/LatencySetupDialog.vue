<script setup lang="ts">
import { useUiStateStore } from '@/useUiStateStore';
import DialogWindow from '@/components/dialogs/DialogWindow.vue';
import { useGeolocationStore } from '@/state/latency/useGeolocationStore';
import { mdiAlert, mdiEyeOffOutline, mdiEyeOutline, mdiOpenInNew } from '@mdi/js';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import FieldWrapper from '@/components/inputs/FieldWrapper.vue';
import { useNumberInputAdapter } from '@/utils/vue-utils';
import { computed, ref } from 'vue';
import { useClipboard } from '@vueuse/core';
import Button from '@/components/buttons/Button.vue';

const uiState = useUiStateStore();
const geolocation = useGeolocationStore();

const clipboard = useClipboard();

const latitude = useNumberInputAdapter(computed({
    get: () => geolocation.latitude,
    set: v => geolocation.latitude = v,
}));

const longitude = useNumberInputAdapter(computed({
    get: () => geolocation.longitude,
    set: v => geolocation.longitude = v,
}));

const msPerMile = useNumberInputAdapter(computed({
    get: () => geolocation.msPerMile,
    set: v => geolocation.msPerMile = v,
}));

const isLocationVisible = ref(false);

function n(s: string | undefined)
{
    const p = parseFloat(s ?? '');
    if (isNaN(p))
        return '';
    else
        return p;
}

async function pasteLocation()
{
    const text = await navigator.clipboard.readText();
    handlePastedText(text);
}

function handlePastedText(text: string): boolean
{
    const split = text.split(',');
    if (split.length == 2)
    {
        const lat = n(split[0]);
        const lon = n(split[1]);

        if (lat !== '' && lon !== '')
        {
            latitude.value = lat;
            longitude.value = lon;
            return true;
        }
    }

    return false;
}

function handlePasteEvent(ev: ClipboardEvent)
{
    if (handlePastedText(ev.clipboardData?.getData('text') ?? ''))
        ev.preventDefault();
}

</script>

<template>

    <DialogWindow v-if="uiState.isLatencySetupDialogOpen"
        @dismiss="uiState.isLatencySetupDialogOpen = false">
        <template #title>
            Latency approximation
        </template>
        <template #default>
            <div class="col">
                <div>
                    Client-side Javascript cannot ping servers to determine latency. Latency can instead be approximated based on geolocation.
                    <a href="https://serverbrowser.tf">serverbrowser.tf</a> does this server-side, likely based on your IP address.
                    Your location data will not be sent anywhere.
                </div>
                <div class="fields">
                    <div class="fields">
                        <FieldWrapper>
                            <template #label>Latitude</template>
                            <input type="number" v-model="latitude" @paste="handlePasteEvent" />
                            <div v-if="!isLocationVisible" class="censor">
                                {{ latitude === '' ? '' : '---' }}
                            </div>
                        </FieldWrapper>
                        <FieldWrapper>
                            <template #label>Longitude</template>
                            <input type="number" v-model="longitude" @paste="handlePasteEvent" />
                            <div v-if="!isLocationVisible" class="censor">
                                {{ longitude === '' ? '' : '---' }}
                            </div>
                        </FieldWrapper>
                    </div>
                    <Button
                        :variant="isLocationVisible ? 'outlined' : 'weak'"
                        :right-icon="isLocationVisible ? mdiEyeOffOutline : mdiEyeOutline"
                        @click="isLocationVisible = !isLocationVisible"
                        class="visibility">
                        {{ isLocationVisible ? 'Hide' : 'Show' }}
                    </Button>
                </div>
                <div class="from-clipboard">
                    <Button variant="outlined"
                        @click="pasteLocation()">
                        Paste location
                    </Button>
                    <div class="status">
                        <div v-if="clipboard.isSupported.value">
                            Open <a href="https://maps.google.com/" target="_blank">Google Maps</a>
                            <span class="inline-icon">
                                <SvgIcon :path="mdiOpenInNew" />
                            </span>, right-click on the map, click coordinates to copy.
                        </div>
                        <div v-else>
                            <span class="inline-icon">
                                <SvgIcon :path="mdiAlert" />
                            </span>
                            This browser does not support the clipboard API.
                        </div>
                    </div>
                </div>
                <div class="from-device">
                    <Button variant="outlined"
                        @click="geolocation.setFromCurrentPosition()">
                        Device location
                    </Button>
                    <div class="status">
                        <div v-if="!geolocation.isGeolocationSupported">
                            <span class="inline-icon">
                                <SvgIcon :path="mdiAlert" />
                            </span>
                            This browser does not support the location API.
                        </div>
                        <div v-else-if="geolocation.permissionState === 'denied'">
                            <span class="inline-icon">
                                <SvgIcon :path="mdiAlert" />
                            </span>
                            Permission denied - the site cannot prompt for location until allowed through browser site settings.
                        </div>
                        <div v-else>
                            Click and allow location access to load from your device's current location.
                        </div>
                    </div>
                </div>
                <div class="fields">
                    <FieldWrapper>
                        <template #label>Ms per mile</template>
                        <input type="number" v-model="msPerMile" />
                    </FieldWrapper>
                    <div class="sec">
                        latency = max(5, round(distance in miles &times; ms per mile))
                    </div>
                </div>
            </div>
        </template>
    </DialogWindow>

</template>

<style scoped lang="scss">
.col {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .error {
        color: $fg-error;
    }

    > .fields {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 8px;

        > .visibility {
            width: 70px;
        }

        > .fields {
            display: flex;
            flex-direction: column;
            gap: 2px;
            flex: 1;
        }
        > .sec {
            @include font-sec;
            color: $fg-sec;
        }

        :deep(.sb-field-wrapper) {
            > .label {
                min-width: 70px;
            }

            [type=number] {
                width: 64px;
            }

            .censor {
                position: absolute;
                top: 0;
                left: 0;
                bottom: 0;
                right: 0;
                z-index: 1;
                display: flex;
                flex-direction: row;
                align-items: center;
                padding: 0 4px;
                background: $field-bg;
                pointer-events: none;
            }
        }
    }

    > .from-clipboard, .from-device {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 8px;

        > .btn {
            flex-shrink: 0;
            min-width: 100px;
        }
    }
}
</style>