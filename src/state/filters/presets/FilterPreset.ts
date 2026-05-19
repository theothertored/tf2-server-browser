import type { FilterSet } from "@/state/filters/FilterSet";
import type { MapFilterSet } from "@/state/filters/map/MapFilterSet";
import type { ServerFilterSet } from "@/state/filters/server/ServerFilterSet";

export interface FilterPreset<T extends FilterSet = FilterSet> 
{
    id: string;
    name: string;
    filter: T;
}

export type ServerFilterPreset = FilterPreset<ServerFilterSet>;
export type MapFilterPreset = FilterPreset<MapFilterSet>;

export type FilterPreset_Predefined<T extends FilterSet> = Omit<FilterPreset<T>, 'id'>;

export type ServerFilterPredefinedPreset = FilterPreset_Predefined<ServerFilterSet>;
export type MapFilterPredefinedPreset = FilterPreset_Predefined<MapFilterSet>;