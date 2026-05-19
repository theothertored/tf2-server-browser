import type { ServerBrowserDotTFServerInfo } from "@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerInfo";
import type { TF2Server } from "@/state/servers/tf2-server/TF2Server";

export function TF2Server_fromServerInfoOrUndefined(
    info: ServerBrowserDotTFServerInfo,
    calculateLatency: (info: ServerBrowserDotTFServerInfo) => number | undefined,
): TF2Server
export function TF2Server_fromServerInfoOrUndefined(
    info: ServerBrowserDotTFServerInfo | undefined,
    calculateLatency: (info: ServerBrowserDotTFServerInfo) => number | undefined,
): TF2Server | undefined
export function TF2Server_fromServerInfoOrUndefined(
    info: ServerBrowserDotTFServerInfo | undefined,
    calculateLatency: (info: ServerBrowserDotTFServerInfo) => number | undefined,
): TF2Server | undefined
{
    if (!info) return;

    const tagsSplit = info.keywords.split(',')
        .map(t => t.trim())
        .filter(t => !!t);

    const tagsSplitLowercase = tagsSplit.map(t => t.toLocaleLowerCase());

    return {
        info,
        nameLowercase: info.name.toLocaleLowerCase(),
        mapLowercase: info.map.toLocaleLowerCase(),
        tagsSplit,
        tagsSplitLowercase: tagsSplitLowercase,
        supportsReplays: tagsSplitLowercase.includes('replays'),
        latency: calculateLatency(info),

        connectCommand: `connect ${info.server ?? ''}`,
        steamConnectUrl: `steam://connect/${info.server ?? ''}`,
    };
}