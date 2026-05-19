import { TextFilter_parsePhrases } from "@/state/filters/text-filters/TextFilter_parsePhrases";
import { describe, it, expect } from 'vitest';

describe('TextFilter_parse', () =>
{
    it('parses simple phrases', () =>
    {
        const result = TextFilter_parsePhrases('hello; world;  foo  ');
        expect(result).toHaveLength(3);
        expect(result[0]).toEqual({
            negate: false,
            caseSensitive: false,
            insignificant: false,
            matchMode: 'contains',
            phraseString: 'hello',
            rawString: 'hello'
        });
        expect(result[2]?.phraseString).toBe('foo');
    });

    it('handles modifiers correctly', () =>
    {
        const result = TextFilter_parsePhrases('-@hello; #tag; =equals; ~partial; ?^regex$');

        expect(result).toHaveLength(5);

        expect(result[0]).toMatchObject({
            negate: true,
            caseSensitive: true,
            insignificant: false,
            matchMode: 'contains',
            phraseString: 'hello'
        });

        expect(result[1]).toMatchObject({
            negate: false,
            caseSensitive: false,
            insignificant: true,
            matchMode: 'contains',
            phraseString: 'tag'
        });

        expect(result[2]).toMatchObject({ matchMode: 'equals', phraseString: 'equals' });
        expect(result[3]).toMatchObject({ matchMode: 'contains', phraseString: 'partial' });
        expect(result[4]).toMatchObject({ matchMode: 'regex', phraseString: '^regex$' });
    });

    it('last match mode wins', () =>
    {
        const result = TextFilter_parsePhrases('~?=equals; ?~contains; =?regex');

        expect(result[0]?.modifiers.matchMode).toBe('equals');
        expect(result[1]?.modifiers.matchMode).toBe('contains');
        expect(result[2]?.modifiers.matchMode).toBe('regex');
    });

    it('handles whitespace and modifier spacing', () =>
    {
        const result = TextFilter_parsePhrases(' - @  hello ;  #   tag  ; =  equals match ');

        expect(result[0]).toMatchObject({
            negate: true,
            caseSensitive: true,
            phraseString: 'hello'
        });

        expect(result[1]).toMatchObject({
            insignificant: true,
            phraseString: 'tag'
        });

        expect(result[2]?.phraseString).toBe('equals match');
    });

    it('handles escaping', () =>
    {
        const result = TextFilter_parsePhrases(
            String.raw`\-negated; @case\@sensitive; a\;b; \\backslash; \ space`
        );

        expect(result).toHaveLength(5);

        expect(result[0]?.phraseString).toBe('-negated');
        expect(result[1]?.phraseString).toBe('case\\@sensitive');
        expect(result[2]?.phraseString).toBe('a;b');
        expect(result[3]?.phraseString).toBe('\\backslash');
        expect(result[4]?.phraseString).toBe(' space');
    });

    it('trims whitespace but respects escaped whitespace', () =>
    {
        const result = TextFilter_parsePhrases(String.raw`  hello world  ; \  leading; trailing\  ;\  leading and trailing\  `);

        expect(result[0]?.phraseString).toBe('hello world');
        expect(result[1]?.phraseString).toBe('  leading');
        expect(result[2]?.phraseString).toBe('trailing  ');
        expect(result[3]?.phraseString).toBe('  leading and trailing  ');
    });

    it('handles the special "#" case', () =>
    {
        const result = TextFilter_parsePhrases('#; normal; # ');

        expect(result).toHaveLength(3);

        expect(result[0]).toEqual({
            negate: false,
            caseSensitive: false,
            insignificant: true,
            matchMode: 'equals',
            phraseString: '',
            rawString: '#'
        });

        expect(result[2]).toMatchObject({ insignificant: true, rawString: '#' });
    });

    it('handles empty phrases and trailing semicolon', () =>
    {
        const result = TextFilter_parsePhrases(';; hello ;; ; world ;');
        expect(result).toHaveLength(6);
        expect(result[0]?.phraseString).toBe('');
        expect(result[1]?.phraseString).toBe('');
        expect(result[2]?.phraseString).toBe('hello');
        expect(result[3]?.phraseString).toBe('');
        expect(result[4]?.phraseString).toBe('');
        expect(result[5]?.phraseString).toBe('world');
    });

    it('returns empty array for empty input', () =>
    {
        expect(TextFilter_parsePhrases('')).toEqual([]);
        expect(TextFilter_parsePhrases('   ')).toEqual([]);
        expect(TextFilter_parsePhrases(null as any)).toEqual([]);
        expect(TextFilter_parsePhrases(undefined as any)).toEqual([]);
    });

    it('handles complex real-world example', () =>
    {
        const input = '-@CS:GO; #competitive; =DM; ~casual; ?^Hide.*Seek$; \\#special; - #insig';

        const result = TextFilter_parsePhrases(input);

        expect(result).toHaveLength(7);

        expect(result[0]).toMatchObject({ negate: true, caseSensitive: true, phraseString: 'CS:GO' });
        expect(result[1]).toMatchObject({ insignificant: true, phraseString: 'competitive' });
        expect(result[2]).toMatchObject({ matchMode: 'equals', phraseString: 'DM' });
        expect(result[5]).toMatchObject({ phraseString: '#special' });
        expect(result[6]).toMatchObject({ negate: true, insignificant: true, phraseString: 'insig' });
    });

    it('preserves rawString correctly', () =>
    {
        const result = TextFilter_parsePhrases('-@ hello ; = equals match ');

        expect(result[0]?.rawString).toBe('-@ hello ');
        expect(result[1]?.rawString).toBe(' = equals match ');
    });
});