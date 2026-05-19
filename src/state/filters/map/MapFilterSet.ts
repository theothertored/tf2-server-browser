export type MapFilterSet = Partial<{
    maps: string;
}>;

export function MapFilterSet_createDefault(): MapFilterSet
{
    return {};
}

export function MapFilterSet_isValid(value: unknown): value is MapFilterSet
{
    return true;
}

export function MapFilterSet_clone(filters: MapFilterSet): MapFilterSet
{
    return { ...filters };
}

export function MapFilterSet_areEqual(a: MapFilterSet | null | undefined, b: MapFilterSet | null | undefined): boolean
{
    return (a?.maps ?? '') === (b?.maps ?? '');
}
