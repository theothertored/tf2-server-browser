
export function String_isPrecededBy(s: string, i: number, part: string): boolean
{
    return s.substring(i - part.length, i) === part;
}