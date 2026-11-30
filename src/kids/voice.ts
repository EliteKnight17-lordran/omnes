/**
 * The read-aloud voice (Bible Reels and reveal scenes). On by default, because
 * young readers need to hear the words. Separate from sound effects and music,
 * which stay off until turned on. Remembered on this phone.
 */
const KEY = 'omnes.voice';

export function loadVoiceOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveVoiceOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* storage blocked: the choice lasts for this visit */
  }
}
