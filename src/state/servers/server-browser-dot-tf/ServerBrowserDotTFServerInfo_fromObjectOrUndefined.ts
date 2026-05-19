import type { ServerBrowserDotTFServerInfo } from "@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerInfo";
import { ensureGeoip as ensureGeoipOrUndefined, ensureNumber, ensureString, ensureVisibilityOptions } from "@/utils/ensure";

    export function ServerBrowserDotTFServerInfo_fromObjectOrUndefined(raw: unknown): ServerBrowserDotTFServerInfo | undefined
    {
        if (!raw || typeof raw !== 'object') return undefined;

        const obj = raw as { [k in keyof ServerBrowserDotTFServerInfo]?: unknown };

        const info = {
            ip: ensureString(obj.ip),
            steamid: ensureString(obj.steamid),
            server: ensureString(obj.server),
            name: ensureString(obj.name),
            map: ensureString(obj.map),
            keywords: ensureString(obj.keywords),
            players: ensureNumber(obj.players),
            maxPlayers: ensureNumber(obj.maxPlayers),
            visibility: ensureVisibilityOptions(obj.visibility),
            regions: ensureNumber(obj.regions),
            region: ensureNumber(obj.region),
            geoip: ensureGeoipOrUndefined(obj.geoip),
            active_hours: ensureNumber(obj.active_hours),
            bots: ensureNumber(obj.bots),
            category: ensureString(obj.category),
        };

        if (!info.server.trim() || !info.name.trim())
            return undefined;
        else
            return info;
    }
