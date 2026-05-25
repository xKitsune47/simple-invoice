import { describe, expect, it } from "vitest";
import { amountToPolishWords, numberToPolishWords } from "@/lib/number-to-polish-words";

describe("number to polish words", () => {
  it("converts integer number", () => {
    expect(numberToPolishWords(1234)).toBe("jeden tysiąc dwieście trzydzieści cztery");
  });

  it("converts amount with grosze", () => {
    expect(amountToPolishWords(1234.56)).toBe(
      "jeden tysiąc dwieście trzydzieści cztery złote 56/100 groszy",
    );
  });
});
