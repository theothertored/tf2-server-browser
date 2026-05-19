import { Geoip_isValid, type Geoip } from "@/state/latency/Latency_utils";
import { ServerBrowserDotTFServerVisibilityOptions } from "@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerInfo";

export function ensureString(v: unknown): string
{
    if (typeof v === 'string') return v;
    else if (v) return `${v}`;
    else return '';
}

export function ensureNumber(v: unknown): number
{
    if (typeof v === 'number') return v;
    else if (typeof v === 'string') return parseFloat(v);
    else return -1;
}

export function ensureVisibilityOptions(v: unknown): ServerBrowserDotTFServerVisibilityOptions
{
    if (v === 1 || v === '1')
        return ServerBrowserDotTFServerVisibilityOptions.PasswordProtected;
    else
        return ServerBrowserDotTFServerVisibilityOptions.Normal;
}

export function ensureGeoip(v: unknown): Geoip | undefined
{
    if (Geoip_isValid(v))
        return v;
    else
        return undefined;
}
