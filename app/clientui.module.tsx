"use client";
export function ClientTime({ date, options }: { date: Date, options?: Intl.DateTimeFormatOptions }) {
  return (<time suppressHydrationWarning={true}>{new Intl.DateTimeFormat(undefined, (options ? { dateStyle: "medium", timeStyle: "short", ...options } : { dateStyle: "medium", timeStyle: "short" })).format(new Date(date))}</time>);
}