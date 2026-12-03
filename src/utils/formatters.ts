export const DEFAULT_ROCKET_IMAGE =
  "https://placehold.co/800x500/1e293b/94a3b8?text=No+Rocket+Image";

export function formatCurrency(cost: number | null | undefined): string {
  if (cost === null || cost === undefined || Number.isNaN(cost)) {
    return "Undisclosed";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cost);
}

export function formatNumber(
  value: number | string | null | undefined,
): string {
  if (value === null || value === undefined || value === "") return "";
  const numeric =
    typeof value === "string" ? Number(value.replace(/,/g, "")) : value;
  if (Number.isNaN(numeric)) return "";
  return new Intl.NumberFormat("en-US").format(numeric);
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) {
    return "Not yet flown / Unknown";
  }
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function getSafeDescription(
  description: string | null | undefined,
): string {
  return description?.trim() || "No description available for this rocket.";
}

export function getSafeCountry(countryCode: string | null | undefined): string {
  return countryCode?.trim() || "Unknown";
}
