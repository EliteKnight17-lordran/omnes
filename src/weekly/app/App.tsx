import type { ReactNode } from "react";
import { DAY_IDS } from "../engine";
import { Guide, Shell } from "../components/Shell";
import { DayPlayer } from "../features/day/DayPlayer";
import { Home } from "../features/home/Home";
import { Join } from "../features/join/Join";
import { Teacher } from "../features/teacher/Teacher";
import { WeekMap } from "../features/week/WeekMap";
import { useLang } from "../i18n/lang";
import { S } from "../i18n/strings";
import { href, useRoute, type Route } from "./router";
import { LangProvider } from "../i18n/lang";
import { Adult } from "../features/adult/Adult";
import { Landing } from "../../landing/Landing";
import { loadAudience } from "./audience";

import { getWeek } from "./weeks";

function NotFound() {
  const { t } = useLang();
  return (
    <Shell>
      <Guide>{t(S.notFound)}</Guide>
      <a href={href.home()} className="btn-sun mt-4 w-full">{t(S.home)}</a>
    </Shell>
  );
}

/** The weekly path and teacher page. Returns null on hashes owned by the story-quest app. */
export function WeeklyApp({ fallback }: { fallback: ReactNode }) {
  const route = useRoute();
  if (!route) {
    // Story-quest hashes: ask Child or Adult the first time, then remember it on this device.
    const audience = loadAudience();
    return (
      <LangProvider>
        {audience === "children" ? fallback : audience === "adults" ? <Adult /> : <Landing />}
      </LangProvider>
    );
  }
  return (
    <LangProvider>
      <Routes route={route} />
    </LangProvider>
  );
}

function Routes({ route }: { route: Route }) {
  switch (route.name) {
    case "home":
      return <Home />;
    case "teacher":
      return <Teacher />;
    case "start":
      return <Landing />;
    case "adult":
      return <Adult weekId={route.weekId} />;
    case "join":
      return <Join code={route.code} />;
    case "week": {
      const week = getWeek(route.weekId);
      return week ? <WeekMap key={week.id} week={week} /> : <NotFound />;
    }
    case "day": {
      const week = getWeek(route.weekId);
      const day = week?.days.find((d) => d.id === route.dayId);
      return week && day && DAY_IDS.includes(day.id) ? <DayPlayer key={`${week.id}-${day.id}`} week={week} day={day} /> : <NotFound />;
    }
  }
}
