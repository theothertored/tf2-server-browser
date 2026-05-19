import type { TextFilter_Phrase } from "@/state/filters/text-filters/TextFilter_Phrase";
import { TextFilter_Phrase_MatchModeOptions } from "./TextFilter_Phrase_MatchModeOptions";

export function TextFilter_parsePhrases(input: string): TextFilter_Phrase[]
{
    if (!input?.trim()) return [];

    const backslash = '\\';
    const isBlank = (c: string) => /\s/.test(c);
    const isBackslash = (c: string) => c === backslash;
    const isDelimiter = (c: string) => c === ',';
    const isModifier = (c: string) => c === '+'
        || c === '-'
        || c === '@'
        || c === '%'
        || c === '#'
        || c === '!'
        || c === '='
        || c === '~'
        || c === '?';


    const phrases: TextFilter_Phrase[] = [];
    let i = 0;
    const len = input.length;

    while (i < len)
    {
        let negate: boolean | undefined = undefined;
        let caseSensitive: boolean | undefined = undefined;
        let insignificant: boolean | undefined = undefined;
        let matchMode: TextFilter_Phrase_MatchModeOptions | undefined = undefined;

        let phraseString = '';
        let rawString = '';

        let processingModifiers = true;
        let afterLeadingWhitespace = false;
        let trimTrailingWhitespace = true;

        while (i < len)
        {
            const char = input[i]!;
            const charIsBlank = isBlank(char);

            if (isBackslash(char))
            {
                i++;

                const next = input[i]!;
                const nextIsDelimiter = isDelimiter(next);
                const nextIsBackslash = isBackslash(next);
                const nextIsModifier = isModifier(next);
                const nextIsBlank = isBlank(next);

                const discardBackslash = nextIsBackslash
                    || nextIsDelimiter
                    || (processingModifiers && (nextIsModifier || nextIsBlank))
                    || (!afterLeadingWhitespace && nextIsBlank);

                if (discardBackslash)
                    phraseString += next;
                else
                    phraseString += char + next;

                if (processingModifiers)
                    processingModifiers = false;

                if (nextIsBlank)
                {
                    afterLeadingWhitespace = true;
                    trimTrailingWhitespace = false;
                }

                rawString += char + next;
                i++;
                continue;
            }

            if (isDelimiter(char))
            {
                // end phrase
                i++;
                break;
            }

            if (processingModifiers)
            {
                switch (char)
                {
                    case '+': negate = false; break;
                    case '-': negate = true; break;
                    case '@': caseSensitive = true; break;
                    case '%': caseSensitive = false; break;
                    case '#': insignificant = true; break;
                    case '!': insignificant = false; break;
                    case '=': matchMode = TextFilter_Phrase_MatchModeOptions.Equals; break;
                    case '~': matchMode = TextFilter_Phrase_MatchModeOptions.Contains; break;
                    case '?': matchMode = TextFilter_Phrase_MatchModeOptions.Regex; break;
                    default:
                        if (!charIsBlank)
                        {
                            // first non-modifier non-blank character
                            processingModifiers = false;
                            afterLeadingWhitespace = true;
                            trimTrailingWhitespace = true;
                            phraseString += char;
                        }
                }

                rawString += char;
                i++;
                continue;
            }

            if (afterLeadingWhitespace || !charIsBlank)
                phraseString += char;

            if (!afterLeadingWhitespace && !charIsBlank)
                afterLeadingWhitespace = true;

            if (!charIsBlank)
                trimTrailingWhitespace = true;

            rawString += char;
            i++;
        }


        phraseString = trimTrailingWhitespace ? phraseString.trimEnd() : phraseString.replace(/\\(\s+)$/, '$1');

        phrases.push({
            modifiers: {
                negate,
                caseSensitive,
                insignificant,
                matchMode,
            },
            phraseString,
            rawString,
        });
    }

    return phrases;
}
