import { TextFilter_Phrase_MatchModeOptions } from "@/state/filters/text-filters/TextFilter_Phrase_MatchModeOptions";

export type TextFilter_Phrase_Modifiers = {
    negate: boolean;
    caseSensitive: boolean;
    insignificant: boolean;
    matchMode: TextFilter_Phrase_MatchModeOptions;
};

export type TextFilter_Phrase = {
    modifiers: Partial<TextFilter_Phrase_Modifiers>;
    phraseString: string;
    rawString: string;
};
