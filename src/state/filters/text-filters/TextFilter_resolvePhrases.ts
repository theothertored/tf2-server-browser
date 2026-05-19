import type { TextFilter_Phrase, TextFilter_Phrase_Modifiers } from "@/state/filters/text-filters/TextFilter_Phrase";
import { TextFilter_Phrase_MatchModeOptions } from "@/state/filters/text-filters/TextFilter_Phrase_MatchModeOptions";

export type TextFilter_Phrase_MatchFunction = (target: string) => number;

export type TextFilter_Phrase_Resolved = {
    phrase: TextFilter_Phrase;
    matchFunction: TextFilter_Phrase_MatchFunction;
    resolvedModifiers: TextFilter_Phrase_Modifiers;
};

export function TextFilter_resolvePhrases(
    phrases: TextFilter_Phrase[],
    defaults: Partial<TextFilter_Phrase_Modifiers> = {}
): TextFilter_Phrase_Resolved[]
{
    return Array.from(TextFilter_resolvePhrasesIterable(phrases, defaults));
}

export function* TextFilter_resolvePhrasesIterable(
    phrases: TextFilter_Phrase[],
    defaults: Partial<TextFilter_Phrase_Modifiers> = {}
): Iterable<TextFilter_Phrase_Resolved>
{
    const m: TextFilter_Phrase_Modifiers = {
        negate: defaults.negate ??= false,
        caseSensitive: defaults.caseSensitive ??= false,
        insignificant: defaults.insignificant ??= false,
        matchMode: defaults.matchMode ??= TextFilter_Phrase_MatchModeOptions.Contains,
    };

    for (const phrase of phrases)
    {
        if (phrase.phraseString === '')
        {
            m.negate = phrase.modifiers.negate ?? m.negate;
            m.caseSensitive = phrase.modifiers.caseSensitive ?? m.caseSensitive;
            m.insignificant = phrase.modifiers.insignificant ?? m.insignificant;
            m.matchMode = phrase.modifiers.matchMode ?? m.matchMode;
        }
        else
        {
            const resolvedModifiers: TextFilter_Phrase_Modifiers = {
                negate: phrase.modifiers.negate ?? m.negate,
                caseSensitive: phrase.modifiers.caseSensitive ?? m.caseSensitive,
                insignificant: phrase.modifiers.insignificant ?? m.insignificant,
                matchMode: phrase.modifiers.matchMode ?? m.matchMode,
            };

            let matchFunction: TextFilter_Phrase_MatchFunction;

            const toMatch = resolvedModifiers.caseSensitive ? phrase.phraseString : phrase.phraseString.toLocaleLowerCase();

            switch (resolvedModifiers.matchMode)
            {
                case TextFilter_Phrase_MatchModeOptions.Equals:
                    matchFunction = s => s === toMatch ? toMatch.length : 0;
                    break;
                case TextFilter_Phrase_MatchModeOptions.Contains:
                    matchFunction = s => s.includes(toMatch) ? toMatch.length : 0;
                    break;
                case TextFilter_Phrase_MatchModeOptions.Regex:
                    try
                    {
                        const regex = new RegExp(toMatch);
                        matchFunction = s => regex.exec(s)?.[0].length ?? 0;
                    } 
                    catch (err)
                    {
                        console.error('Regex phrase is not valid.', err);
                        matchFunction = s => 0;
                    }
                    break;
                default:
                    throw new Error('Unexpected match mode.');
            }

            yield {
                phrase,
                matchFunction,
                resolvedModifiers,
            };
        }
    }
}
