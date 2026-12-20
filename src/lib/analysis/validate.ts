import { z } from "zod";
import { isRentalPrice, quoteContainsCompleteAmount } from "./prices";
import { originalQuotedArea } from "./quoted-area";

export const listingCandidateSchema = z.object({
  address: z.string().min(1).max(300), addressSnippet: z.string().min(1).max(500),
  claims: z.array(z.object({
    kind: z.enum(["asking_price", "monthly_rent", "opening_bid", "judgment", "bedrooms", "bathrooms", "interior_area", "condition", "year_built", "residential_units"]),
    value: z.string().min(1).max(500), snippet: z.string().min(1).max(1000),
  })).max(30),
});
export const extractionSchema = z.object({ candidates: z.array(listingCandidateSchema).max(5) });
export type ListingCandidate = z.infer<typeof listingCandidateSchema>;
export type ListingClaim = ListingCandidate["claims"][number];
export type ParsedProperty = { candidate: ListingCandidate; receipt: string };
const priceKinds: ReadonlySet<ListingClaim["kind"]> = new Set(["asking_price", "monthly_rent", "opening_bid", "judgment"]);

// Exact quotations establish textual support, not truth or correct attribution.
// Target-context attribution still needs live adversarial checks and user confirmation.
export function validateExtraction(body: unknown, suppliedText: string) {
  const result = extractionSchema.parse(body);
  const anchors = result.candidates.map(candidate => ({ candidate, start: suppliedText.indexOf(candidate.addressSnippet) })).sort((a, b) => a.start - b.start);
  for (const [index, { candidate, start }] of anchors.entries()) {
    if (!suppliedText.includes(candidate.addressSnippet) || !candidate.addressSnippet.includes(candidate.address)) throw new Error("Unsupported address quotation.");
    const contextStart = index === 0 ? 0 : start;
    const contextEnd = anchors[index + 1]?.start ?? suppliedText.length;
    for (const claim of candidate.claims) {
      if (claim.kind === "interior_area" && suppliedText.includes(claim.snippet) && !claim.snippet.includes(claim.value)) {
        claim.value = originalQuotedArea(claim.value, claim.snippet) ?? claim.value;
      }
      if (claim.kind === "asking_price" && isRentalPrice(claim.snippet)) throw new Error("Advertised rent is not a purchase asking price.");
      if (claim.kind === "monthly_rent" && !/\/\s*(?:mo|month)\b|\bmonthly\b|\bper\s+month\b/i.test(claim.snippet)) throw new Error("Monthly rent requires an explicit rental period in its quotation.");
      if (claim.kind === "monthly_rent" && claim.snippet.includes(claim.value)) {
        // Keep the full quotation, but pass just the amount to the price checks and rent calculator.
        const amount = claim.value.match(/^(\$?\d+(?:,\d{3})*(?:\.\d{1,2})?)(?:\s*\/\s*(?:mo|month)|\s+(?:per\s+month|monthly))\.?$/i);
        if (amount) claim.value = amount[1];
      }
      if (!suppliedText.includes(claim.snippet) || !claim.snippet.includes(claim.value)) throw new Error("Unsupported claim quotation or value.");
      if (claim.kind === "year_built") {
        const statedYears = [...claim.snippet.matchAll(/\b(?:year\s+built|built(?:\s+in)?|construction\s+year|year\s+of\s+construction)\s*[:=–—-]?\s*(?:circa\s+|c\.\s*)?(\d{4})\b/gi)];
        if (!statedYears.some(match => match[1] === claim.value)) throw new Error("An explicit construction year is required; history dates are not build years.");
      }
      let occurrence = suppliedText.indexOf(claim.snippet, contextStart);
      if (occurrence < 0 || occurrence + claim.snippet.length > contextEnd) {
        throw new Error("Claim belongs to another or ambiguous property context.");
      }
      if (priceKinds.has(claim.kind)) {
        while (occurrence >= 0 && occurrence + claim.snippet.length <= contextEnd
          && !quoteContainsCompleteAmount(suppliedText, occurrence, claim.snippet, claim.value)) {
          occurrence = suppliedText.indexOf(claim.snippet, occurrence + 1);
        }
        if (occurrence < 0 || occurrence + claim.snippet.length > contextEnd) throw new Error("The copied price must quote the complete amount.");
      }
    }
  }
  return result;
}

export const analysisSchema = z.object({
  summary: z.string().min(1).max(2000),
  findings: z.array(z.object({
    explanation: z.string().min(1).max(1500), evidenceIds: z.array(z.string()).min(1).max(12),
    numericClaims: z.array(z.object({ evidenceId: z.string(), value: z.number().finite() })).max(20),
  })).max(12),
  unansweredQuestions: z.array(z.string().min(1).max(500)).max(15),
  consistencyFlags: z.array(z.string().min(1).max(500)).max(10),
});
export function validateAnalysis(body: unknown, evidence: ReadonlyMap<string, string | number | null>) {
  const result = analysisSchema.parse(body);
  for (const finding of result.findings) {
    if (finding.evidenceIds.some(id => !evidence.has(id))) throw new Error("Unknown evidence reference.");
    for (const claim of finding.numericClaims) {
      if (!finding.evidenceIds.includes(claim.evidenceId) || evidence.get(claim.evidenceId) !== claim.value) {
        throw new Error("Unsupported numeric claim.");
      }
    }
  }
  return result;
}
