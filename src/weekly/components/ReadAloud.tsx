import { useEffect, useState } from "react";
import { useLang } from "../i18n/lang";
import { S } from "../i18n/strings";

const hasSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Reads text aloud with the phone's own voice. Nothing is sent anywhere. Hidden if the phone can't speak. */
export function ReadAloud({ text, auto = false }: { text: string; auto?: boolean }) {
  const { lang, t } = useLang();
  const [speaking, setSpeaking] = useState(false);

  const speak = () => {
    if (!hasSpeech()) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const want = lang === "tl" ? ["fil", "tl"] : ["en"];
    const voice = synth.getVoices().find((v) => want.some((w) => v.lang.toLowerCase().startsWith(w)));
    if (voice) u.voice = voice;
    u.lang = lang === "tl" ? "fil-PH" : "en-US";
    u.rate = 0.9;
    u.onend = u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(u);
  };

  useEffect(() => {
    if (auto) speak();
    return () => {
      if (hasSpeech()) window.speechSynthesis.cancel();
    };
    // Re-read when the text or language changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, lang]);

  if (!hasSpeech()) return null;
  return (
    <button
      type="button"
      className="btn-ghost text-base min-h-12 px-4"
      aria-label={t(speaking ? S.stop : S.listen)}
      onClick={() => (speaking ? (window.speechSynthesis.cancel(), setSpeaking(false)) : speak())}
    >
      <span aria-hidden>{speaking ? "⏹️" : "🔊"}</span> {t(speaking ? S.stop : S.listen)}
    </button>
  );
}
