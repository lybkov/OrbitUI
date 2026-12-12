export const NO_METRIC_DATA = "Нет данных";
const valid = (value: number | null | undefined): value is number =>
  value != null && Number.isFinite(value) && value >= 0;
export function formatBytes(
  value: number | null | undefined,
  locale = "ru-RU",
): string {
  if (!valid(value)) return NO_METRIC_DATA;
  const units = ["Б", "КиБ", "МиБ", "ГиБ", "ТиБ", "ПиБ", "ЭиБ"];
  const index =
    value === 0 ? 0 : Math.min(6, Math.floor(Math.log(value) / Math.log(1024)));
  return (
    new Intl.NumberFormat(locale, {
      maximumFractionDigits: index >= 3 ? 2 : 0,
    }).format(value / 1024 ** index) +
    " " +
    units[index]
  );
}
export function formatPercent(
  value: number | null | undefined,
  unit: "ratio" | "percent",
  locale = "ru-RU",
): string {
  if (!valid(value)) return NO_METRIC_DATA;
  return (
    new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(
      unit === "ratio" ? value * 100 : value,
    ) + "%"
  );
}
export function formatUptime(seconds: number | null | undefined): string {
  if (!valid(seconds)) return NO_METRIC_DATA;
  const days = Math.floor(seconds / 86400),
    hours = Math.floor((seconds % 86400) / 3600),
    minutes = Math.floor((seconds % 3600) / 60);
  return days
    ? `${days} д. ${hours} ч.`
    : hours
      ? `${hours} ч. ${minutes} мин.`
      : minutes
        ? `${minutes} мин.`
        : `${Math.floor(seconds)} с.`;
}
export function formatDateTime(
  value: string | number | Date | null | undefined,
  locale = "ru-RU",
  timeZone?: string,
): string {
  if (value == null) return NO_METRIC_DATA;
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: "short",
        timeStyle: "short",
        timeZone,
      }).format(date)
    : NO_METRIC_DATA;
}
