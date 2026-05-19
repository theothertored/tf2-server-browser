import { ServerBrowserDotTFServerVisibilityOptions } from "@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerInfo";
import type { ServerFilterSet } from "@/state/filters/server/ServerFilterSet";
import type { TF2Server } from '@/state/servers/tf2-server/TF2Server';
import { Number_isBetween } from "@/utils/misc-utils";
import { TextFilter_checkName, TextFilter_checkTags } from "@/state/filters/text-filters/TextFilter_check";
import type { TextFilter_Phrase_Resolved } from "@/state/filters/text-filters/TextFilter_resolvePhrases";

export function checkServerFilter(
    s: TF2Server,
    f: ServerFilterSet,
    namePhrases: TextFilter_Phrase_Resolved[],
    tagsPhrases: TextFilter_Phrase_Resolved[],
): boolean
{
    // range
    if (!Number_isBetween(s.latency, f.latencyMin, f.latencyMax)) return false;
    if (!Number_isBetween(s.info.players, f.playerCountMin, f.playerCountMax)) return false;
    if (!Number_isBetween(s.info.maxPlayers, f.playerLimitMin, f.playerLimitMax)) return false;

    // checkboxes
    if (f.notFull && (s.info.players ?? 0) >= s.info.maxPlayers) return false;
    if (f.hasPlayers && (s.info.players ?? 0) <= 0) return false;
    if (f.supportsReplays && !s.supportsReplays) return false;
    if (f.notPasswordProtected && s.info.visibility !== ServerBrowserDotTFServerVisibilityOptions.Normal) return false;
    if (f.hasTags && !s.info.keywords.trim()) return false;

    // region
    if (f.region !== undefined && f.region !== s.info.region) return false;

    // text filters
    if (!TextFilter_checkName(namePhrases, s.info.name ?? '', s.nameLowercase)) return false;
    if (!TextFilter_checkTags(tagsPhrases, s.tagsSplit, s.tagsSplitLowercase)) return false;

    return true;
}