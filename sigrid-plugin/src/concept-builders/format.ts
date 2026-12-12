// Shared Dutch formatting for the Sigrid concept builders.

// Closing line from the handout's own example (§6).
export const OBSERVATION_DISCLAIMER =
    "Deze samenvatting is observatie-evidence, geen score of oordeel.";

// Dutch number format: 3.25 -> "3,3", 4 -> "4". Missing values become "–".
export const formatNumber = (value: unknown): string => {
    if (typeof value !== "number" || Number.isNaN(value)) {
        return "–";
    }

    return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
};