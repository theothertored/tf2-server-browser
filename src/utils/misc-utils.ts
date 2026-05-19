export function px(n: number | undefined | null): string | undefined
{
    if (n === undefined || n === null) return undefined;
    else if (n === 0) return '0';
    else return `${n}px`;
}

export function Number_isBetween(n: number | undefined | null, min: number | undefined | null, max: number | undefined | null)
{
    if (n === undefined || n === null) return (min === null || min === undefined) && (max === null || max === undefined);

    return (min === null || min === undefined || n >= min)
        && (max === null || max === undefined || n <= max);
}

export function Number_isNumber(n: unknown): n is number
{
    return typeof n === 'number' && !isNaN(n);
}

export function delay(ms: number): Promise<void>
{
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function pluralize(count: number, word: string) 
{
    return `${count} ${word}${(count === 1 ? '' : 's')}`;
}