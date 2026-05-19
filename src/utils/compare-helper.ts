
export class CompareHelper<T>
{
    public result: boolean;
    public a: T;
    public b: T;

    constructor(
        a: T | null | undefined,
        b: T | null | undefined,
    ) 
    {
        this.result = (a === null || a === undefined) === (b === null || b === undefined);
        this.a = a!;
        this.b = b!;
    }

    string(f: (x: T) => string | null | undefined): CompareHelper<T>
    {
        if (this.result && (f(this.a) ?? '') !== (f(this.b) ?? '')) this.result = false;
        return this;
    }

    number(f: (x: T) => number | null | undefined): CompareHelper<T>
    {
        if (this.result)
        {
            const a = f(this.a);
            const b = f(this.b);
            if (typeof a === 'number' && typeof b === 'number' && a !== b)
                this.result = false;
            else if (!!a !== !!b)
                this.result = false;

        }
        return this;
    }

    boolean(f: (x: T) => boolean | null | undefined): CompareHelper<T>
    {
        if (this.result)
        {
            const a = f(this.a);
            const b = f(this.b);
            if (!!a !== !!b)
                this.result = false;

        }
        return this;
    }
}

export function compare<T>(a: T | null | undefined, b: T | null | undefined): CompareHelper<T>
{
    return new CompareHelper(a, b);
}
