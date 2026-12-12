import { meta } from "zod/v4/core";
import type { EvidencePeriod, ObservationConcept } from "../../shared/contract";
import type { OkResult, BuildResult } from "../../shared/types";
import { OBSERVATION_DISCLAIMER, formatNumber } from "./format";

// Maintainability Concepts
// Quentin: a Markdown table and a written concept per run.
// Anisa (#16426): checks on the response, a date window, warnings and a period.

type MaintainabilityProps = {
    data: OkResult;
    startDate?: string;
    endDate?: string;
    type: string;
    category: string;
};
type ConceptMeta = Pick<MaintainabilityProps, "type" | "category">;

type MaintainabilityRating = {
    maintainabilityDate: string;
    maintainability?: number;
    duplication?: number;
    unitSize?: number;
    unitComplexity?: number;
    unitInterfacing?: number;
    moduleCoupling?: number;
    componentIndependence?: number;
    componentEntanglement?: number;
    volumeInLoc?: number;
};

type PreparedMaintainability = {
    ratings: MaintainabilityRating[];
    period?: EvidencePeriod;
    warnings: string[];
};

const hasRatings = (body: unknown): body is { allRatings: unknown[] } =>
    typeof body === "object" &&
    body !== null &&
    "allRatings" in body &&
    Array.isArray((body as { allRatings: unknown }).allRatings);

const isRating = (entry: unknown): entry is MaintainabilityRating =>
    typeof entry === "object" &&
    entry !== null &&
    "maintainabilityDate" in entry &&
    typeof (entry as { maintainabilityDate: unknown }).maintainabilityDate === "string" &&
    !Number.isNaN(new Date((entry as { maintainabilityDate: string }).maintainabilityDate).getTime());

// Checks the response and keeps the measurements inside the window, oldest first.
// Only measurements up to the end date count, so a run is reproducible (handout §4).
const PrepareMaintainabilityData = (
    props: MaintainabilityProps
): PreparedMaintainability => {
    if (!props.data.ok) {
        return { ratings: [], warnings: [] };
    }

    if (!hasRatings(props.data.body)) {
        return { ratings: [], warnings: ["incomplete-data"] };
    }

    const allRatings = props.data.body.allRatings;
    const valid = allRatings.filter(isRating);
    const warnings = valid.length !== allRatings.length ? ["incomplete-data"] : [];

    const ratings = valid
        .filter((entry) => {
            const date = new Date(entry.maintainabilityDate);

            if (props.startDate !== undefined && date < new Date(props.startDate)) {
                return false;
            }

            if (props.endDate !== undefined && date > new Date(props.endDate)) {
                return false;
            }

            return true;
        })
        .sort(
            (a, b) =>
                new Date(a.maintainabilityDate).getTime() -
                new Date(b.maintainabilityDate).getTime()
        );

    if (ratings.length === 0) {
        return { ratings, warnings };
    }

    const period: EvidencePeriod = {
        start: new Date(ratings[0].maintainabilityDate).toISOString(),
        end: new Date(ratings[ratings.length - 1].maintainabilityDate).toISOString(),
    };

    return { ratings, period, warnings };
};

const MAINTAINABILITY_COLUMNS: [keyof MaintainabilityRating, string][] = [
    ["maintainability", "Onderhoudbaarheid"],
    ["duplication", "Duplicatie"],
    ["unitSize", "Unitgrootte"],
    ["unitComplexity", "Unitcomplexiteit"],
    ["unitInterfacing", "Unitinterfaces"],
    ["moduleCoupling", "Modulekoppeling"],
    ["componentIndependence", "Componentonafhankelijkheid"],
    ["componentEntanglement", "Componentverstrengeling"],
    ["volumeInLoc", "Volume in LOC"],
];

const MaintainabilityChart = (prepared: PreparedMaintainability, meta: ConceptMeta): ObservationConcept => {
    // Built as an array of lines, so the Markdown table renders (same approach as SecurityChart).
    const lines = [
        "### Onderhoudbaarheid per meting",
        "",
        `| Datum | ${MAINTAINABILITY_COLUMNS.map(([, label]) => label).join(" | ")} |`,
        `| --- | ${MAINTAINABILITY_COLUMNS.map(() => "---:").join(" | ")} |`,
        ...prepared.ratings.map(
            (entry) =>
                `| ${entry.maintainabilityDate} | ${MAINTAINABILITY_COLUMNS.map(([field]) => formatNumber(entry[field])).join(" | ")} |`
        ),
    ];

    return { text: lines.join("\n"), period: prepared.period, ...meta };
};

const MaintainabilityWrittenConcepts = (
    prepared: PreparedMaintainability,
    meta: ConceptMeta,
    endDate?: string
): ObservationConcept => {
    const lines = [
        "De onderhoudbaarheid van de teamsoftware werd opgevolgd op basis van beschikbare Sigrid-metingen.",
    ];

    const scored = prepared.ratings.filter(
        (entry) => typeof entry.maintainability === "number"
    );

    if (scored.length > 0) {
        const latest = scored[scored.length - 1];
        const average =
            scored.reduce((sum, entry) => sum + (entry.maintainability as number), 0) /
            scored.length;

        lines.push(
            `Bij de laatste meting (${latest.maintainabilityDate}) was de onderhoudbaarheid ${formatNumber(latest.maintainability)}.`,
            endDate !== undefined
                ? `De gemiddelde onderhoudbaarheid tot en met ${new Date(endDate).toISOString().split("T")[0]} was ${formatNumber(average)}.`
                : `De gemiddelde onderhoudbaarheid over de hele looptijd was ${formatNumber(average)}.`
        );
    }

    lines.push(OBSERVATION_DISCLAIMER);

    return { text: lines.join("\n\n"), period: prepared.period, type: meta.type, category:"Table" };
};

export const MaintainabilityConcepts = (
    props: MaintainabilityProps
): BuildResult => {
    const prepared = PrepareMaintainabilityData(props);
    const meta: ConceptMeta= {type: props.type, category: props.category};

    if (prepared.ratings.length === 0) {
        return { concepts: [], warnings: prepared.warnings };
    }

    return {
        concepts: [
            MaintainabilityChart(prepared, meta),
            MaintainabilityWrittenConcepts(prepared, meta, props.endDate),
        ],
        warnings: prepared.warnings,
    };
};