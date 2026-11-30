import { go, href } from "../app/router";
import { saveAudience } from "../app/audience";
import { useLang } from "../i18n/lang";
import { S } from "../i18n/strings";

/** Goes back to the Child or Adult screen. */
export function AudienceSwitch({ className = "btn-ghost text-base min-h-12 px-4" }: { className?: string }) {
  const { t } = useLang();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        saveAudience(null);
        go(href.start());
      }}
    >
      <span aria-hidden>🔄</span> {t(S.switchWho)}
    </button>
  );
}
