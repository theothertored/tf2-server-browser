import { String_isPrecededBy } from "@/utils/string-utils";
import { expect, test } from "vitest";

test('preceded by', () => {
    expect(String_isPrecededBy('012345', 3, '2')).toBe(true)
    expect(String_isPrecededBy('012345', 3, '3')).toBe(false)
    expect(String_isPrecededBy('012345', 3, '4')).toBe(false)
    expect(String_isPrecededBy('012345', 0, '')).toBe(true)
    expect(String_isPrecededBy('012345', 5, '4')).toBe(true)
    expect(String_isPrecededBy('012345', 1, '0')).toBe(true)
})