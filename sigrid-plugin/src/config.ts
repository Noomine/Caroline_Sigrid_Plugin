import z from "zod";

const Config = z.strictObject({
  enabled: z.boolean(),
  keys: z.record(z.string(), z.string()),
  host: z
    .url()
    .refine((value) => value.startsWith("https://"), "Host must use HTTPS")
    .default("https://sigrid-says.com"),
  customer: z.string().min(1),
  system: z.string().min(1),
  dataType: z
    .enum(["maintainability", "security", "architecture", "all"])
    .default("maintainability"),
  // Optional period (YYYY-MM-DD). Without them: the 30 days up to the run date.
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export type Config = z.infer<typeof Config>;

export default Config;
