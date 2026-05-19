import { type TextFilter_Phrase_Resolved } from "./TextFilter_resolvePhrases";
import { assert } from "@vueuse/core";

export function TextFilter_checkName(phrases: TextFilter_Phrase_Resolved[], raw: string, lowercase: string): boolean
{
    let positivePhraseCount = 0;
    let positiveMatchCount = 0;

    for (const { phrase: p, matchFunction: f, resolvedModifiers: m } of phrases)
    {
        if (!m.negate) positivePhraseCount++;

        const isMatch = f(m.caseSensitive ? raw : lowercase) > 0;
        if (isMatch)
        {
            if (m.negate) return false;
            positiveMatchCount++;
        }
    }

    if (positivePhraseCount > 0)
        return positiveMatchCount > 0;
    else
        return true;
}

export function TextFilter_checkTags(phrases: TextFilter_Phrase_Resolved[], rawArray: string[], lowercaseArray: string[]): boolean
{
    assert(rawArray.length === lowercaseArray.length);

    let positivePhraseCount = 0;
    let positiveMatchCount = 0;

    let insignificantPhraseCount = 0;
    const insignificantTags = new Set<string>();

    for (const { phrase: p, matchFunction: f, resolvedModifiers: m } of phrases)
    {
        if (m.insignificant) insignificantPhraseCount++;
        else if (!m.negate) positivePhraseCount++;

        for (let i = 0; i < rawArray.length; i++)
        {
            const isMatch = f(m.caseSensitive ? rawArray[i]! : lowercaseArray[i]!);

            if (isMatch)
            {
                if (m.insignificant)
                {
                    // matched an insignificant tag, add to set of insignificant tags
                    insignificantTags.add(rawArray[i]!);
                }
                else if (m.negate)
                {
                    // matched a negated tag, exit
                    return false;
                }
                else
                {
                    // matched a positive tag, count
                    positiveMatchCount++;
                }
            }
        }
    }

    // if there's at least one insignificant tag, check if there are non-insignificant tags
    if (insignificantPhraseCount > 0 && insignificantTags.size >= rawArray.length)
        return false;

    // only true if all positive tags were matched
    return positivePhraseCount <= positiveMatchCount;
}


export function TextFilter_checkMap(phrases: TextFilter_Phrase_Resolved[], raw: string, lowercase: string): boolean
{
    let anyPositive = false;
    let maxMatchLength = 0;
    let maxMatchLengthNegate = false;

    for (const { phrase: p, matchFunction: f, resolvedModifiers: m } of phrases)
    {
        if (!m.negate && !anyPositive) anyPositive = true;

        const matchLength = f(m.caseSensitive ? raw : lowercase);
        if (matchLength > maxMatchLength) 
        {
            maxMatchLength = matchLength;
            maxMatchLengthNegate = m.negate;
        }
    }

    if (maxMatchLength > 0)
        return !maxMatchLengthNegate;
    else
        return !anyPositive;
}
