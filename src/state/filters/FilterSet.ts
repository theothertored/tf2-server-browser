import type { MapFilterSet } from "@/state/filters/map/MapFilterSet";
import type { ServerFilterSet } from "@/state/filters/server/ServerFilterSet";

export type FilterSet = ServerFilterSet | MapFilterSet;

export enum FilterSetName
{
    Server = 'server',
    Map = 'map',
}