import SigridAdapter from "../../../../sigrid-plugin/src";
import type { FetchJson } from "../../../../sigrid-plugin/src/types/contract";

// Plays Lectura's role (handout §4): runs on the server, adds the Sigrid token
// and turns HTTP errors into the handout's failure codes.
const fetchJson: FetchJson = async ({ url, headers }) => {
  try {
    const res = await fetch(url, {
      headers: {
        ...headers,
        Authorization: `Bearer ${process.env.SIGRID_TOKEN}`,
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (res.status === 401 || res.status === 403) {
      return { ok: false, status: res.status, failure: "auth-expired" };
    }
    if (res.status === 429) {
      return { ok: false, status: res.status, failure: "rate-limited" };
    }
    if (!res.ok) {
      return { ok: false, status: res.status, failure: "unreachable" };
    }

    return { ok: true, status: res.status, body: await res.json() };
  } catch {
    return { ok: false, status: null, failure: "unreachable" };
  }
};

export async function POST(request: Request) {
  const { config } = await request.json();
  const result = await SigridAdapter.run({
    config,
    now: new Date(),
    fetchJson,
  });
  return Response.json(result);
}
