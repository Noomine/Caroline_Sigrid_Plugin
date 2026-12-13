import type { Config } from "../config";

export const calculatePeriod = (now: Date, config: Config) => {
  const today = now.toISOString().slice(0, 10);

  const endDate = config.endDate ?? today;

  let startDate = config.startDate;
  if (!startDate) {
    const thirtyDaysAgo = new Date(endDate);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    startDate = thirtyDaysAgo.toISOString().slice(0, 10);
  }

  if (startDate > endDate) return null;

  const periodConfig = { ...config, startDate, endDate };
  const startConfig = { ...periodConfig, endDate: startDate };

  return { startDate, endDate, periodConfig, startConfig };
};
