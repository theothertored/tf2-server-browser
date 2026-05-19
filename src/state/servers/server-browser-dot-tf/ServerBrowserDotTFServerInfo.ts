import type { Geoip } from "@/state/latency/Latency_utils";

export enum ServerBrowserDotTFServerVisibilityOptions
{
    Normal = 0,
    PasswordProtected = 1,
}

export interface ServerBrowserDotTFServerInfo
{
    ip: string;
    steamid: string;
    server: string;
    name: string;
    map: string;
    keywords: string;
    players?: number | undefined;
    maxPlayers: number;
    visibility: ServerBrowserDotTFServerVisibilityOptions;
    regions: number;
    region: number;
    geoip: Geoip | undefined;
    active_hours: number;
    bots: number;
    category: string;
}
