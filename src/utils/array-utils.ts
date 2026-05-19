export function Array_sortByString<T>(array: T[], desc: boolean, selector: (item: T) => string): T[]
{
    return array.sort((a, b) => selector(a).toLocaleLowerCase().localeCompare(selector(b).toLocaleLowerCase()) * (desc ? -1 : 1));
}

export function Array_sortByNumber<T>(array: T[], desc: boolean, selector: (item: T) => number): T[]
{
    return array.sort((a, b) => (selector(a) - selector(b)) * (desc ? -1 : 1));
}

export function Array_last<T>(array: T[]): T | undefined
{
    return array[array.length - 1];
}
