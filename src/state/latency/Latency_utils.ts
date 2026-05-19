import { Number_isNumber } from "@/utils/misc-utils";

export type Geoip = [lat: number, lon: number];

export function Geoip_isValid(value: unknown): value is Geoip
{
    if (!Array.isArray(value)) return false;
    if (value.length != 2) return false;
    const [lat, lon] = value;
    return Number_isNumber(lat) && Number_isNumber(lon);
}

// https://github.com/serverbrowser-tf/serverbrowser.tf/blob/master/client/src/utils.ts
export function Latency_calculateLongLatDistance(
    point1: Geoip,
    point2: Geoip,
): number
{
    const R = 3959; // Earth's radius in miles
    const [lat1, lon1] = point1.map((deg) => (deg * Math.PI) / 180);
    const [lat2, lon2] = point2.map((deg) => (deg * Math.PI) / 180);

    const dLat = lat2! - lat1!;
    const dLon = lon2! - lon1!;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1!) * Math.cos(lat2!) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
