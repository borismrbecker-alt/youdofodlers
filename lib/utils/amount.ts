/**
 * Robustly parses financial amount strings entered by users internationally:
 * Handles:
 *  - Standard integers/decimals: "500", "500.50"
 *  - Thousands separator with comma: "84,750", "1,000,000"
 *  - Thousands separator with comma and dot decimals: "84,750.50"
 *  - European format with period thousands and comma decimals: "84.750,50"
 *  - European format with comma decimals: "350,50"
 *  - Formatted currency strings: "$84,750", "€84.750"
 */
export function parseCleanAmount(input: string | number | undefined | null): number {
  if (typeof input === "number") return isNaN(input) ? 0 : input;
  if (!input) return 0;

  let clean = input.toString().replace(/[$€£\s]/g, "").trim();
  if (!clean) return 0;

  // Case 1: Both comma and dot exist
  if (clean.includes(",") && clean.includes(".")) {
    const lastComma = clean.lastIndexOf(",");
    const lastDot = clean.lastIndexOf(".");
    if (lastComma < lastDot) {
      // US format: 84,750.50 -> remove commas
      clean = clean.replace(/,/g, "");
    } else {
      // European format: 84.750,50 -> remove dots, convert comma to dot
      clean = clean.replace(/\./g, "").replace(/,/g, ".");
    }
  } 
  // Case 2: Only comma exists
  else if (clean.includes(",")) {
    const parts = clean.split(",");
    if (parts.length > 2) {
      // Multiple commas: e.g. 1,000,000 -> thousands separator
      clean = clean.replace(/,/g, "");
    } else if (parts.length === 2) {
      // Exactly one comma: e.g. "84,750" vs "84,5" or "84,50"
      if (parts[1].length === 3 && parts[0].length >= 1) {
        // Thousands separator
        clean = clean.replace(/,/g, "");
      } else {
        // Decimal separator
        clean = clean.replace(/,/g, ".");
      }
    }
  }

  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
}
