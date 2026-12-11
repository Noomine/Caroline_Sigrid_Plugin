import type { ZodObject } from "zod";

// ---- Je plugin ----------------------------------------------------------

export interface PluginAdapter {
  manifest: PluginManifest;
  /** Gooit nooit: elke fout komt terug als { ok: false }. Een exceptie wordt "internal-error". */
  run(context: PluginRunContext): Promise<AdapterResult>;
}

// ---- Wat je plugin krijgt (§4) -----------------------------------------

export interface PluginRunContext {
  /** Instellingen van het team. Al gecontroleerd met je configSchema, maar getypt als unknown: parse zelf. */
  config: unknown;
  /** Het moment van de run. */
  now: Date;
  /** Je enige weg naar buiten. */
  fetchJson: FetchJson;
}

export type FetchJson = (request: FetchJsonRequest) => Promise<FetchJsonResult>;

export interface FetchJsonRequest {
  /** Absolute https-URL, naar een host die je opgaf. Altijd GET. Hoogstens 15 s en 2 MiB. */
  url: string;
  /** Vandaag komt alleen Accept door; andere headers vallen weg. Nooit een credential. */
  headers?: Record<string, string>;
}

export type FetchJsonResult =
  | { ok: true; status: number; body: unknown } // alleen bij 2xx
  | {
      ok: false;
      status: number | null;
      /** 401/403 → auth-expired, 429 → rate-limited, al de rest → unreachable. */
      failure: "auth-expired" | "unreachable" | "rate-limited";
      detail?: string;
    };

// ---- Wat je plugin teruggeeft (§6, §7) ---------------------------------

export type AdapterResult =
  | { ok: true; concepts: ObservationConcept[]; warnings: string[] }
  | { ok: false; failure: AdapterFailure; detail?: string };

export type AdapterFailure =
  | "auth-expired"
  | "unreachable"
  | "rate-limited"
  | "invalid-config";

export interface ObservationConcept {
  /** Niet leeg. Nederlands, Markdown. Personen alleen als [[key]]. */
  text: string;
  period?: EvidencePeriod;
}

export interface EvidencePeriod {
  /** UTC ISO-datetime, bv. "2026-09-01T00:00:00.000Z". */
  start: string;
  /** UTC ISO-datetime, niet vóór start. */
  end: string;
}

// ---- Wat je plugin verklaart (§8) --------------------------------------

export interface PluginManifest {
  id: string;
  version: string;
  title: string;
  description: string;
  /** "generic" | "git" | "attendance" | "assignment" | "exam" | "peer" | "self" | "autograder" | "ans" */
  icon: string;
  yieldsScore: false;
  /** Minstens één. */
  features: PluginFeature[];
  capabilities: ["run"];
  /** Strikt z.strictObject, zonder z.record (behalve het lijstje sleutels), met de twee velden uit §4. */
  configSchema: ZodObject;
  /** Velden van configSchema; nooit iets met een login, naam, e-mailadres of URL. */
  readableConfigKeys: string[];
}

export interface PluginFeature {
  /** Minstens één punt, bv. "jira.tasks": kleine letters en cijfers, koppeltekens alleen ertussen. */
  key: string;
  /** Vertaalsleutel voor de naam die de lector ziet; geef de NL-naam erbij. */
  labelKey: string;
}
