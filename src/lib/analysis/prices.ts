// Explicit rental wording must never seed a purchase-price assumption.
export const isRentalPrice = (snippet: string) => /\b(?:rent|rental|lease|monthly)\b|\/\s*(?:mo|month)\b|\bper\s+month\b/i.test(snippet);

const dollarAmount = /^\$?\d+(?:,\d{3})*(?:\.\d{1,2})?$/;

export function copiedDollars(text: string) {
  const amount = text.trim();
  if (!dollarAmount.test(amount)) return null;
  const value = Number(amount.replace(/[$,]/g, ""));
  return Number.isFinite(value) ? value : null;
}

export function quoteContainsCompleteAmount(source: string, quoteStart: number, snippet: string, value: string) {
  const amount = value.trim();
  if (!dollarAmount.test(amount)) return true;

  for (let offset = snippet.indexOf(amount); offset !== -1; offset = snippet.indexOf(amount, offset + 1)) {
    const start = quoteStart + offset;
    const end = start + amount.length;
    const prefix = source[start - 1] === "$" && !amount.startsWith("$") ? start - 1 : start;
    // Check the original text on both sides. A supplied excerpt can stop inside a number.
    const before = source.slice(Math.max(0, prefix - 2), prefix);
    const after = source.slice(end, end + 2);
    if (!/[\w$+−-]$|\d[.,]$/.test(before) && !/^(?:[\w%]|[.,]\d)/.test(after)) return true;
  }
  return false;
}
