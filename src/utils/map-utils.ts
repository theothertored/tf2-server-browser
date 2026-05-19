
export function Map_computeIfAbsent<K, V>(map: Map<K, V>, key: K, compute: () => V): V
{
    let value = map.get(key);

    if (value === undefined) 
    {
        value = compute();
        map.set(key, value);
    }

    return value;
}

export function Map_addIfAbsentOrMutateExisting<K, V>(map: Map<K, V>, key: K, valueIfAbsent: V, mutate: (value: V) => V): V
{
    let value = map.get(key);
    let newValue: V;

    if (value === undefined)
        newValue = valueIfAbsent;
    else
        newValue = mutate(value);

    map.set(key, newValue);
    return newValue;
}

export function Map_getAndDelete<K, V>(map: Map<K, V>, key: K): V | undefined
{
    const value = map.get(key);
    map.delete(key);
    return value;
}