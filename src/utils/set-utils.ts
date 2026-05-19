export function Set_toggle<T>(set: Set<T>, value: T, force?: boolean): boolean
{
    const has = set.has(value);
    const shouldHave = force ?? !has;
    
    if (has !== shouldHave)
    {
        if (has)
            set.delete(value);
        else
            set.add(value);
    }

    return shouldHave;
}