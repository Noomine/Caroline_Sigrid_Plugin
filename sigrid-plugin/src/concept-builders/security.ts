import type { ObservationConcept } from "../../shared/contract";
import type { OkResult, BuildResult } from "../../shared/types";
import { OBSERVATION_DISCLAIMER } from "./format";

type SecurityProps = {
    data: OkResult;
    type: string;
    category: string;
    startDate?: string;
    endDate?: string;
};

// Sigrid statuses that mean the problem is still in the code:
// new (RAW), confirmed (REFINED) or planned to be fixed (WILL_FIX).
// FIXED, ACCEPTED and FALSE_POSITIVE are not counted.
const OPEN_FINDING_STATUSES = new Set(["RAW", "REFINED", "WILL_FIX"]);

const countOpenSecurityFindings = (props: SecurityProps) => {
    const body: unknown = props.data.ok ? props.data.body : [];

    const findings: unknown[] = Array.isArray(body)
        ? body
        : body !== null &&
          typeof body === "object" &&
          "findings" in body &&
          Array.isArray(body.findings)
            ? body.findings
            : [];

    const counts = {
        CRITICAL: 0,
        HIGH: 0,
        MEDIUM: 0,
        LOW: 0,
    };

    for (const item of findings) {
        if (item === null || typeof item !== "object") continue;

        const finding = item as {
            status?: string;
            severity?: string;
        };

        if (!OPEN_FINDING_STATUSES.has(finding.status?.toUpperCase() ?? "")) continue;

        switch (finding.severity?.toUpperCase()) {
            case "CRITICAL":
                counts.CRITICAL++;
                break;
            case "HIGH":
                counts.HIGH++;
                break;
            case "MEDIUM":
                counts.MEDIUM++;
                break;
            case "LOW":
                counts.LOW++;
                break;
        }
    }

    return counts;
};

// Counts per severity plus the total, shared by the chart and the written concept.
const summariseOpenSecurityFindings = (props: SecurityProps) => {
    const counts = countOpenSecurityFindings(props);
    const total = counts.CRITICAL + counts.HIGH + counts.MEDIUM + counts.LOW;

    return { counts, total };
};

const SecurityChart = (props: SecurityProps): ObservationConcept => {
    const { counts, total } = summariseOpenSecurityFindings(props);

    return {
        text: [
            "### Open beveiligingsbevindingen",
            "",
            "| Ernst | Open bevindingen |",
            "| --- | ---: |",
            `| Kritiek | ${counts.CRITICAL} |`,
            `| Hoog | ${counts.HIGH} |`,
            `| Gemiddeld | ${counts.MEDIUM} |`,
            `| Laag | ${counts.LOW} |`,
            `| **Totaal** | **${total}** |`,
        ].join("\n"),
        type: props.type,
        category: "Table",
    };
};

const SecurityWrittenConcepts = (props: SecurityProps): ObservationConcept => {
    const { counts, total } = summariseOpenSecurityFindings(props);

    return {
        text:
            `Het team had ${total} open beveiligingsbevindingen: ` +
            `${counts.CRITICAL} kritiek, ` +
            `${counts.HIGH} hoog, ` +
            `${counts.MEDIUM} gemiddeld en ` +
            `${counts.LOW} laag. ` +
            OBSERVATION_DISCLAIMER,
        type: props.type,
        category:props.category,
    };
};

export const SecurityConcepts = (props: SecurityProps): BuildResult => {
    return {
        concepts: [SecurityChart(props), SecurityWrittenConcepts(props)],
        warnings: [],
    };
};