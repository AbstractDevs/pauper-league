const format = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
export function eventDate(date: string) {
  return format.format(new Date(`${date}T00:00:00Z`));
}
