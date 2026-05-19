import type { MapFilterSet } from "@/state/filters/map/MapFilterSet";
import { TextFilter_checkMap } from "@/state/filters/text-filters/TextFilter_check";
import type { TextFilter_Phrase_Resolved } from "@/state/filters/text-filters/TextFilter_resolvePhrases";
import type { TF2Server } from '@/state/servers/tf2-server/TF2Server';

export function checkMapFilter(
    s: TF2Server, 
    f: MapFilterSet,
    mapPhrases: TextFilter_Phrase_Resolved[],
): boolean
{
    return TextFilter_checkMap(mapPhrases, s.info.map ?? '', s.mapLowercase);
}