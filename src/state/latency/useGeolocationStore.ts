import { Geoip_isValid, Latency_calculateLongLatDistance, type Geoip } from '@/state/latency/Latency_utils';
import { StorageSerializers_number, useSerializer, useSettings } from '@/state/settings/useSettings';
import { usePermission } from '@vueuse/core';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { computed, watch, type WatchHandle } from 'vue';

export const useGeolocationStore = defineStore('useGeolocationStore', () =>
{
    const { isSupported: isGeolocationSupported, query: promptForPermission, state: permissionState } = usePermission('geolocation', {
        controls: true,
    });

    const { latitude, longitude, msPerMile } = useSettings('geolocation', {
        latitude: useSerializer(StorageSerializers_number),
        longitude: useSerializer(StorageSerializers_number),
        msPerMile: 0.04,
    });

    function watchGeolocation(func: () => void): WatchHandle
    {
        return watch([validGeoip, msPerMile], func);
    }

    const validGeoip = computed<Geoip | undefined>(() =>
    {
        const geoip = [latitude.value, longitude.value];
        if (Geoip_isValid(geoip))
            return geoip;
        else
            return undefined;
    });

    async function getCurrentPosition()
    {
        return new Promise<GeolocationPosition>((resolve, reject) =>
        {
            navigator.geolocation.getCurrentPosition(result => resolve(result), reject, {
                enableHighAccuracy: false,
            });
        });
    }

    async function setFromCurrentPosition()
    {
        const position = await getCurrentPosition();
        latitude.value = position.coords.latitude;
        longitude.value = position.coords.longitude;
    }

    function estimateLatencyOrUndefined(geoip: Geoip | undefined): number | undefined
    {
        if (!Geoip_isValid(geoip)) return;
        if (!validGeoip.value) return;
        if (!msPerMile.value) return;
        const distanceInMiles = Latency_calculateLongLatDistance(geoip, validGeoip.value);
        return Math.max(5, Math.round(distanceInMiles * msPerMile.value));
    }

    return {
        latitude,
        longitude,
        msPerMile,
        validGeoip,
        watchGeolocation,

        isGeolocationSupported,
        promptForPermission,
        permissionState,
        setFromCurrentPosition,

        estimateLatencyOrUndefined,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useGeolocationStore, import.meta.hot));
