import type { ServerBrowserDotTFPlayerCountEntry, ServerBrowserDotTFServerDetail } from "@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerDetail";
import { ensureNumber, ensureString } from "@/utils/ensure";

function ServerBrowserDotTFPlayerCountEntry_fromObjectOrUndefined(raw: unknown): ServerBrowserDotTFPlayerCountEntry | undefined
{
    if (!raw || typeof raw !== 'object') return undefined;

    const obj = raw as { [k in keyof ServerBrowserDotTFPlayerCountEntry]?: unknown };

    const timestamp = ensureNumber(obj.timestamp);
    if (!Number.isFinite(timestamp) || timestamp < 0)
        return undefined;

    return {
        map: ensureString(obj.map),
        player_count: Math.max(0, ensureNumber(obj.player_count)),
        player_hours: Math.max(0, ensureNumber(obj.player_hours)),
        raw_hours: Math.max(0, ensureNumber(obj.raw_hours)),
        timestamp,
    };
}

export function ServerBrowserDotTFServerDetail_fromObjectOrUndefined(raw: unknown): ServerBrowserDotTFServerDetail | undefined
{
    if (!raw || typeof raw !== 'object') return undefined;

    const obj = raw as { [k in keyof ServerBrowserDotTFServerDetail]?: unknown };

    if (!Array.isArray(obj.playerCounts))
        return undefined;

    const playerCounts = obj.playerCounts
        .map(ServerBrowserDotTFPlayerCountEntry_fromObjectOrUndefined)
        .filter(entry => !!entry);

    return {
        name: ensureString(obj.name),
        playerCounts,
    };
}
