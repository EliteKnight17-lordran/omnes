import { href } from "../app/router";

/** A small strip on the story-quest home that opens the weekly path and the teacher page. */
export function WeeklyEntry() {
  return (
    <nav aria-label="Omnes" className="mx-auto grid w-full max-w-5xl gap-2 px-4 pt-4 sm:grid-cols-2 md:px-8">
      <a href={href.home()} className="btn-sun text-lg">
        <span aria-hidden>📅</span> Paghahanda sa Linggo
      </a>
      <a href={href.teacher()} className="btn-ghost text-lg">
        <span aria-hidden>🧑‍🏫</span> Para sa guro
      </a>
    </nav>
  );
}
