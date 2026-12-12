import { meta } from "zod/v4/core";
import type { ObservationConcept } from "../../shared/contract";
import type { OkResult, BuildResult } from "../../shared/types";
import { OBSERVATION_DISCLAIMER, formatNumber } from "./format";

type ArchitectureProps = {
    data: OkResult;
    type: string;
    category: string;
    startDate?: string;
    endDate?: string;
};
type ConceptMeta = Pick<ArchitectureProps, "type" | "category">;

// Dutch names for Sigrid's architecture characteristics; unknown keys are shown as-is.
const ARCHITECTURE_LABELS: Record<string, string> = {
    dataAccess: "Datatoegang",
    technologyStack: "Technologiestack",
    evolution: "Evolutie",
    communication: "Communicatie",
    structure: "Structuur",
    knowledge: "Kennis",
    teamStability: "Teamstabiliteit",
    componentCoupling: "Componentkoppeling",
    componentAdjacency: "Componentnabijheid",
    boundedEvolution: "Begrensde evolutie",
    componentFreshness: "Actualiteit van componenten",
    knowledgeAwareness: "Kennisspreiding",
    communicationCentralization: "Centralisatie van communicatie",
    technologyPrevalence: "Gangbaarheid van technologie",
    codeBreakdown: "Codeopbouw",
    componentCohesion: "Componentcohesie",
    dataCoupling: "Datakoppeling",
};

const architectureLabel = (key: string): string => ARCHITECTURE_LABELS[key] ?? key;

// Sigrid's star ratings run from 0.5 to 5.5; 0 (or no number) means "not measured",
// e.g. when there is too little history for team or knowledge properties.
const isMeasured = (rating: unknown): rating is number => typeof rating === "number" && rating > 0;

const architectureValue = (rating: unknown): string =>
    isMeasured(rating) ? formatNumber(rating) : "niet gemeten";

// Returns the body and its ratings, or null when the response has no architecture ratings.
const getArchitectureRatings = (props: ArchitectureProps): { body: any; ratings: any } | null => {
    if (!props.data.ok) {
        return null;
    }

    const body: any = props.data.body;
    if (!body || typeof body !== "object" || !body.ratings) {
        return null;
    }

    return { body, ratings: body.ratings };
};

const ArchitectureChart = (ratings: any, meta: ConceptMeta): ObservationConcept => {
    const entries = [
        ...Object.entries(ratings.subcharacteristics ?? {}).map(([key, rating]) => [key, "Subkenmerk", rating] as const),
        ...Object.entries(ratings.systemProperties ?? {}).map(([key, rating]) => [key, "Systeemeigenschap", rating] as const),
    ];

    const rows = [
        "### Architectuurkwaliteit",
        "",
        "| Kenmerk | Type | Rating |",
        "| --- | --- | ---: |",
        `| Architectuur | Totaal | ${architectureValue(ratings.architecture)} |`,
        ...entries.map(([key, type, rating]) => `| ${architectureLabel(key)} | ${type} | ${architectureValue(rating)} |`),
    ];

    if (entries.some(([, , rating]) => !isMeasured(rating))) {
        rows.push("", "*niet gemeten: Sigrid heeft hiervoor (nog) geen gegevens, bijvoorbeeld door te weinig historiek.*");
    }

    return { text: rows.join("\n"), type: meta.type, category:"Table"};
};

const ArchitectureWrittenConcepts = (ratings: any, meta: ConceptMeta): ObservationConcept => {
    const lines = [
        isMeasured(ratings.architecture)
            ? `De architectuurrating van de teamsoftware is ${formatNumber(ratings.architecture)}.`
            : "Sigrid heeft (nog) geen architectuurrating voor de teamsoftware.",
    ];

    // Only measured properties count for the highest and lowest.
    const properties = (Object.entries(ratings.systemProperties ?? {}) as [string, unknown][])
        .filter((entry): entry is [string, number] => isMeasured(entry[1]))
        .sort((a, b) => b[1] - a[1]);

    if (properties.length > 1) {
        const [highestKey, highest] = properties[0];
        const [lowestKey, lowest] = properties[properties.length - 1];

        lines.push(
            `De hoogst gewaardeerde systeemeigenschap is ${architectureLabel(highestKey)} (${formatNumber(highest)}).`,
            `De laagst gewaardeerde systeemeigenschap is ${architectureLabel(lowestKey)} (${formatNumber(lowest)}).`
        );
    }

    lines.push(OBSERVATION_DISCLAIMER);

    return { text: lines.join("\n\n"), ...meta};
};

// Without "ratings" there is nothing to show: skip the section with a warning
// instead of adding an "unavailable" placeholder as a note.
export const ArchitectureConcepts = (props: ArchitectureProps): BuildResult => {
    const architecture = getArchitectureRatings(props);
    const meta: ConceptMeta = {type: props.type, category: props.category};

    if (!architecture) {
        return { concepts: [], warnings: ["incomplete-data"] };
    }

    return {
        concepts: [
            ArchitectureChart(architecture.ratings, meta),
            ArchitectureWrittenConcepts(architecture.ratings,meta),
        ],
        warnings: [],
    };
};