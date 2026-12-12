import type { EvidencePeriod, ObservationConcept } from "../../shared/contract";
import type { OkResult, BuildResult } from "../../shared/types";
import { OBSERVATION_DISCLAIMER, formatNumber } from "./format";

// Delta Concepts (Quentin, #16908)

type DeltaProps = {
    data: OkResult;
    startDate: string;
    endDate: string;
    type: string;
    category: string;
};


// "steeg met 0,3" / "daalde met 2,2" / "bleef gelijk"
const DeltaWording = (change: number): string => {
    if (change > 0) return `steeg met ${formatNumber(change)}`;
    if (change < 0) return `daalde met ${formatNumber(-change)}`;
    return "bleef gelijk";
};

const asNumber = (value: unknown): number | null =>
    typeof value === "number" && !Number.isNaN(value) ? value : null;

const DELTA_CHARACTERISTICS = [
    { key: "duplication", label: "Duplicatie" },
    { key: "unitSize", label: "Unitgrootte" },
    { key: "unitComplexity", label: "Unitcomplexiteit" },
    { key: "unitInterfacing", label: "Unitinterfaces" },
    { key: "moduleCoupling", label: "Modulekoppeling" },
];

export const DeltaConcepts = (props: DeltaProps): BuildResult => {
    const data: any = props.data.body;

    const evidencePeriod: EvidencePeriod = {
        start: new Date(props.startDate).toISOString(),
        end: new Date(props.endDate).toISOString(),
    };
    const periodText = `tussen ${props.startDate} en ${props.endDate}`;

    // label, start value, end value (null when Sigrid has no value)
    const measures: [string, number | null, number | null][] = [
        ["Systeemrating", asNumber(data?.systemRatingAtStart), asNumber(data?.systemRatingAtEnd)],
        ["Bestandsrating", asNumber(data?.filesRatingAtStart), asNumber(data?.filesRatingAtEnd)],
        ...DELTA_CHARACTERISTICS.map(({ key, label }): [string, number | null, number | null] => [
            label,
            asNumber(data?.[key]?.filesRiskProfileAtStart?.rating),
            asNumber(data?.[key]?.filesRiskProfileAtEnd?.rating),
        ]),
    ];

    // No values at all (the "empty" scenario): skip this section with a warning.
    if (measures.every(([, start, end]) => start === null && end === null)) {
        return { concepts: [], warnings: ["incomplete-data"] };
    }

    const rows = [
        "### Verandering van de codekwaliteit",
        "",
        `| Kenmerk | ${props.startDate} | ${props.endDate} | Verandering |`,
        "| --- | ---: | ---: | ---: |",
    ];
    const sentences: string[] = [];

    for (const [label, start, end] of measures) {
        const change = start !== null && end !== null ? end - start : null;

        rows.push(
            `| ${label} | ${start === null ? "n.v.t." : formatNumber(start)} | ${end === null ? "n.v.t." : formatNumber(end)} | ${change === null ? "n.v.t." : formatNumber(change)} |`
        );

        if (change !== null) {
            sentences.push(`- ${label} ${DeltaWording(change)} ${periodText}.`);
        }
    }

    if (measures.some(([, start, end]) => start === null || end === null)) {
        rows.push(
            "",
            "*n.v.t.: Sigrid heeft op die datum geen waarde voor dit kenmerk, bijvoorbeeld omdat de code toen nog niet bestond of niet gewijzigd werd.*"
        );
    }

    const chart: ObservationConcept = { text: rows.join("\n"), period: evidencePeriod, type: props.type, category: "Table" };
    const writtenConcept: ObservationConcept = {
        text: [
            "Verandering van de codekwaliteit van het team:",
            "",
            ...(sentences.length > 0 ? sentences : [`- Er zijn geen vergelijkbare metingen ${periodText}.`]),
            "",
            OBSERVATION_DISCLAIMER,
        ].join("\n"),
        period: evidencePeriod,
        type: props.type,
        category: props.category,
    };

    return { concepts: [chart, writtenConcept], warnings: [] };
};