export const barrierStatus = { new: "Sent to the team", working: "Being worked on", solved: "Solved" } as const;

const format = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const dateText = (iso: string) => format.format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso));
/** Today's date in Nigeria, as YYYY-MM-DD. */
export const today = () => new Date(Date.now() + 3_600_000).toISOString().slice(0, 10);
