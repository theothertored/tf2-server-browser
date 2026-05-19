import type { TextFilter_Phrase_MatchModeOptions } from "./TextFilter_Phrase_MatchModeOptions";


export const TextFilter_Phrase_MatchFunctions: Record<TextFilter_Phrase_MatchModeOptions, (phrase: string, s: string) => boolean> = {
    equals: (phrase, s) => phrase === s,
    contains: (phrase, s) => s.includes(phrase),
    regex: (phrase, s) => new RegExp(phrase,).test(s),
};
