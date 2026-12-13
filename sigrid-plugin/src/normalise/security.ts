import type { SecurityData } from "./shared"

export const normaliseSecurity = (body: any): SecurityData | null => {

  const securityFindings = Array.isArray(body) ? body : body?.findings;

  if (!Array.isArray(securityFindings)) return null;  

  const data: SecurityData = { critical: 0, high: 0, medium: 0, low: 0 };

  for (const finding of securityFindings) {
    const status = finding?.status?.toUpperCase();
    const severity = finding?.severity?.toUpperCase();

    if (status !== "RAW" && status !== "REFINED" && status !== "WILL_FIX")
      continue;

    if (severity === "CRITICAL") data.critical++;
    else if (severity === "HIGH") data.high++;
    else if (severity === "MEDIUM") data.medium++;
    else if (severity === "LOW") data.low++;
  }

  return data;
}
