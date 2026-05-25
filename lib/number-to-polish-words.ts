const ONES = ["", "jeden", "dwa", "trzy", "cztery", "pięć", "sześć", "siedem", "osiem", "dziewięć"];

const TEENS = [
  "dziesięć",
  "jedenaście",
  "dwanaście",
  "trzynaście",
  "czternaście",
  "piętnaście",
  "szesnaście",
  "siedemnaście",
  "osiemnaście",
  "dziewiętnaście",
];

const TENS = [
  "",
  "",
  "dwadzieścia",
  "trzydzieści",
  "czterdzieści",
  "pięćdziesiąt",
  "sześćdziesiąt",
  "siedemdziesiąt",
  "osiemdziesiąt",
  "dziewięćdziesiąt",
];

const HUNDREDS = [
  "",
  "sto",
  "dwieście",
  "trzysta",
  "czterysta",
  "pięćset",
  "sześćset",
  "siedemset",
  "osiemset",
  "dziewięćset",
];

const GROUPS: [string, string, string][] = [
  ["", "", ""],
  ["tysiąc", "tysiące", "tysięcy"],
  ["milion", "miliony", "milionów"],
  ["miliard", "miliardy", "miliardów"],
];

const choosePluralForm = (value: number, forms: [string, string, string]) => {
  if (value === 1) {
    return forms[0];
  }

  const mod10 = value % 10;
  const mod100 = value % 100;

  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) {
    return forms[1];
  }

  return forms[2];
};

const convertUnderThousand = (value: number): string => {
  if (value === 0) {
    return "";
  }

  const hundreds = Math.floor(value / 100);
  const tensAndOnes = value % 100;
  const tens = Math.floor(tensAndOnes / 10);
  const ones = tensAndOnes % 10;

  const parts: string[] = [];

  if (hundreds > 0) {
    parts.push(HUNDREDS[hundreds]);
  }

  if (tensAndOnes >= 10 && tensAndOnes < 20) {
    parts.push(TEENS[tensAndOnes - 10]);
  } else {
    if (tens > 1) {
      parts.push(TENS[tens]);
    }

    if (ones > 0) {
      parts.push(ONES[ones]);
    }
  }

  return parts.join(" ");
};

export const numberToPolishWords = (value: number): string => {
  const integerValue = Math.floor(Math.abs(value));

  if (integerValue === 0) {
    return "zero";
  }

  const groups: string[] = [];
  let remaining = integerValue;
  let groupIndex = 0;

  while (remaining > 0) {
    const groupValue = remaining % 1000;

    if (groupValue > 0) {
      const groupWords = convertUnderThousand(groupValue);
      const groupLabel = GROUPS[groupIndex] ? choosePluralForm(groupValue, GROUPS[groupIndex]) : "";

      groups.unshift([groupWords, groupLabel].filter(Boolean).join(" "));
    }

    remaining = Math.floor(remaining / 1000);
    groupIndex += 1;
  }

  return groups.join(" ").trim();
};

export const amountToPolishWords = (value: number): string => {
  const normalized = Number.isFinite(value) ? Math.max(0, value) : 0;
  const zl = Math.floor(normalized);
  const gr = Math.round((normalized - zl) * 100);

  const zlWords = numberToPolishWords(zl);
  const zlForm = choosePluralForm(zl, ["złoty", "złote", "złotych"]);
  const grForm = choosePluralForm(gr, ["grosz", "grosze", "groszy"]);

  return `${zlWords} ${zlForm} ${gr}/100 ${grForm}`.trim();
};
