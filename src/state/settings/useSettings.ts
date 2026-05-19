import { StorageSerializers, useLocalStorage, type RemovableRef, type Serializer, type UseStorageOptions } from "@vueuse/core";

type Widen<T> = T extends boolean ? boolean
    : T extends number ? number
    : T extends string ? string
    : T;

export type UseSettingsResult<T> = {
    [K in keyof T]: RemovableRef<T[K] extends UseSettingsAdvanced<infer S> ? S : Widen<T[K]>>;
};

export type UseSettingsAdvanced<T> = UseStorageOptions<T> & { defaultValue?: T; };

export const StorageSerializers_boolean = StorageSerializers.boolean as Serializer<boolean>;
export const StorageSerializers_number = StorageSerializers.number as Serializer<number>;
export const StorageSerializers_string = StorageSerializers.string as Serializer<string>;

export const Settings_KeyRegistry = new Set<string>();
export function Settings_deleteAll()
{
    for (const key of Settings_KeyRegistry)
        localStorage.removeItem(key);
}

export function useSerializer<T>(serializer: Serializer<T>)
{
    return { serializer };
}

export function useSettings<T extends Record<string, string | number | boolean | UseSettingsAdvanced<any>>>(prefix: string, init: T): UseSettingsResult<T>
{
    return Object_map(init, (key, value) =>
    {
        const isAdvanced = typeof value === 'object';
        const defaultValue = isAdvanced ? value.defaultValue : value;

        const options: UseStorageOptions<T> = isAdvanced ? value : {};

        options.writeDefaults ??= false;

        const resolvedKey = `tf2sb.${prefix}.${key}`;

        Settings_KeyRegistry.add(resolvedKey);

        return useLocalStorage(
            resolvedKey,
            defaultValue,
            options,
        );
    }) as UseSettingsResult<T>;
}

function Object_map<A, B>(obj: Record<string, A>, f: (key: string, value: A) => B)
{
    const out: Record<string, B> = {};

    for (const key in obj)
    {
        out[key] = f(key, obj[key]!);
    }

    return out;
}