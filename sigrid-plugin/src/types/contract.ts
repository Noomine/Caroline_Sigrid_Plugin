import type { ZodObject } from "zod";

// ---- Your plugin ----------------------------------------------------------

export interface PluginAdapter {
  manifest: PluginManifest;
  /** Never throws: every error comes back as { ok: false }. An exception becomes "internal-error". */
  run(context: PluginRunContext): Promise<AdapterResult>;
}

// ---- What your plugin receives (§4) ------------------------------------

export interface PluginRunContext {
  /** The team's settings. Already checked against your configSchema, but typed as unknown: parse them yourself. */
  config: unknown;
  /** The moment of the run. */
  now: Date;
  /** Your only way to the outside world. */
  fetchJson: FetchJson;
}

export type FetchJson = (request: FetchJsonRequest) => Promise<FetchJsonResult>;

export interface FetchJsonRequest {
  /** Absolute https URL, to a host you declared. Always GET. At most 15 s and 2 MiB. */
  url: string;
  /** Today only Accept gets through; other headers are dropped. Never a credential. */
  headers?: Record<string, string>;
}

export type FetchJsonResult =
  | { ok: true; status: number; body: unknown } // only on 2xx
  | {
      ok: false;
      status: number | null;
      /** 401/403 → auth-expired, 429 → rate-limited, everything else → unreachable. */
      failure: "auth-expired" | "unreachable" | "rate-limited";
      detail?: string;
    };

// ---- What your plugin returns (§6, §7) ---------------------------------

export type AdapterResult =
  | { ok: true; concepts: ObservationConcept[]; warnings: string[] }
  | { ok: false; failure: AdapterFailure; detail?: string };

export type AdapterFailure =
  | "auth-expired"
  | "unreachable"
  | "rate-limited"
  | "invalid-config";

export interface ObservationConcept {
  /** Not empty. Dutch, Markdown. People only as [[key]]. */
  text: string;
  type?: "table" | "text";
  period?: EvidencePeriod;
}

export interface EvidencePeriod {
  /** UTC ISO datetime, e.g. "2026-09-01T00:00:00.000Z". */
  start: string;
  /** UTC ISO datetime, not before start. */
  end: string;
}

// ---- What your plugin declares (§8) ------------------------------------

export interface PluginManifest {
  id: string;
  version: string;
  title: string;
  description: string;
  /** "generic" | "git" | "attendance" | "assignment" | "exam" | "peer" | "self" | "autograder" | "ans" */
  icon: string;
  yieldsScore: false;
  /** At least one. */
  features: PluginFeature[];
  capabilities: ["run"];
  /** Strict z.strictObject, without z.record (except the key list), with the two fields from §4. */
  configSchema: ZodObject;
  /** Fields of configSchema; never anything containing a login, name, email address or URL. */
  readableConfigKeys: string[];
}

export interface PluginFeature {
  /** At least one dot, e.g. "jira.tasks": lowercase letters and digits, hyphens only in between. */
  key: string;
  /** Translation key for the name the lecturer sees; also provide the NL name. */
  labelKey: string;
}
