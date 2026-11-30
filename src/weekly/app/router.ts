import { useEffect, useState } from "react";
import type { DayId } from "../engine";

/** Hash routes, so the app works from any static host and from a saved link with no server. */
export type Route =
  | { name: "home" }
  | { name: "teacher" }
  | { name: "start" }
  | { name: "adult"; weekId?: string }
  | { name: "join"; code: string }
  | { name: "week"; weekId: string }
  | { name: "day"; weekId: string; dayId: DayId };

/** Returns null for hashes that belong to the story-quest app (e.g. "#/" or no hash). */
export function parseRoute(hash: string): Route | null {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts[0] === "weekly") return { name: "home" };
  if (parts[0] === "teacher") return { name: "teacher" };
  if (parts[0] === "start") return { name: "start" };
  if (parts[0] === "adult") return { name: "adult", weekId: parts[1] };
  if (parts[0] === "join" && parts[1]) return { name: "join", code: parts[1] };
  if (parts[0] === "week" && parts[1] && parts[2]) return { name: "day", weekId: parts[1], dayId: parts[2] as DayId };
  if (parts[0] === "week" && parts[1]) return { name: "week", weekId: parts[1] };
  return null;
}

export const href = {
  home: () => "#/weekly",
  stories: () => "#/",
  teacher: () => "#/teacher",
  start: () => "#/start",
  adult: (id?: string) => (id ? `#/adult/${id}` : "#/adult"),
  join: (code: string) => `#/join/${code}`,
  week: (id: string) => `#/week/${id}`,
  day: (id: string, day: DayId) => `#/week/${id}/${day}`,
};

export const go = (to: string, replace = false) => {
  const same = window.location.hash === to || (to === "#/" && !window.location.hash);
  if (replace) window.location.replace(to);
  else window.location.hash = to;
  // Re-render even when the hash didn't change (e.g. choosing Child while already on "#/").
  if (same) window.dispatchEvent(new HashChangeEvent("hashchange"));
  window.scrollTo(0, 0);
};

export function useRoute(): Route | null {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  // Bumped on every hashchange so screens that depend on stored choices re-render
  // even when the parsed route is the same (e.g. null before and after choosing Child).
  const [, setTick] = useState(0);
  useEffect(() => {
    const on = () => {
      setRoute(parseRoute(window.location.hash));
      setTick((n) => n + 1);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
