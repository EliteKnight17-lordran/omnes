import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { collectedCount, collectStone, isPouchFull, type StoneCollectionState } from '../games/stones';
import { useAnnounce } from './LiveRegion';
import { useSound } from './Sound';

export interface StoneCollectingGameProps {
  /** Number of stones needed (from the Story_File). */
  requiredStones: number;
  /** Number of distraction objects mixed into the stream (from the Story_File). */
  distractionCount: number;
  /** Called once when the pouch is full. */
  onComplete: (message: string) => void;
}

interface StreamObject {
  id: string;
  isDistraction: boolean;
  emoji: string;
  label: string;
}

const DISTRACTION_EMOJI = ['🌿', '🐚', '🍂', '🪵', '🐸', '🌸'];
const DISTRACTION_NAME: Record<string, string> = {
  '🌿': 'leaf',
  '🐚': 'shell',
  '🍂': 'dry leaf',
  '🪵': 'stick',
  '🐸': 'frog',
  '🌸': 'flower',
};

const HINT = 'That is not a smooth stone. Look for a round, grey stone.';
const DRAG_THRESHOLD_PX = 10;

/** Build a stable mix: stones and distractions interleaved. */
function buildObjects(required: number, distractions: number): StreamObject[] {
  const stones: StreamObject[] = Array.from({ length: required }, (_, i) => ({
    id: `stone-${i + 1}`,
    isDistraction: false,
    emoji: '🪨',
    label: `Stone ${i + 1}`,
  }));
  const others: StreamObject[] = Array.from({ length: distractions }, (_, i) => {
    const emoji = DISTRACTION_EMOJI[i % DISTRACTION_EMOJI.length];
    return {
      id: `distraction-${i + 1}`,
      isDistraction: true,
      emoji,
      label: `${DISTRACTION_NAME[emoji]} ${i + 1}`,
    };
  });
  const mixed: StreamObject[] = [];
  const total = stones.length + others.length;
  let s = 0;
  let d = 0;
  // Place a distraction after every second stone slot so they are mixed.
  for (let i = 0; i < total; i++) {
    const wantDistraction = d < others.length && (i % 2 === 1 || s >= stones.length);
    if (wantDistraction) mixed.push(others[d++]);
    else mixed.push(stones[s++]);
  }
  return mixed;
}

/**
 * Stone_Collecting Mini_Game (Requirements 5.1-5.6). Tap, click, drag, or
 * Enter/Space on a focused object. Rules come from `collectStone`/`isPouchFull`.
 */
export function StoneCollectingGame({
  requiredStones,
  distractionCount,
  onComplete,
}: StoneCollectingGameProps) {
  const announce = useAnnounce();
  const { play } = useSound();
  const objects = useMemo(
    () => buildObjects(requiredStones, distractionCount),
    [requiredStones, distractionCount],
  );
  const [state, setState] = useState<StoneCollectionState>({
    collected: [],
    required: requiredStones,
  });
  const [hint, setHint] = useState('');
  const completedRef = useRef(false);
  const dragStart = useRef<{ id: string; x: number; y: number } | null>(null);

  const full = isPouchFull(state);
  const count = collectedCount(state);

  useEffect(() => {
    if (full && !completedRef.current) {
      completedRef.current = true;
      const message = 'Wonderful! You collected all the stones!';
      announce(message);
      play('success');
      onComplete(message);
    }
  }, [full, announce, play, onComplete]);

  const select = (obj: StreamObject) => {
    if (full) return;
    if (obj.isDistraction) {
      setHint(HINT);
      announce(HINT);
      return;
    }
    if (state.collected.includes(obj.id)) return;
    const next = collectStone(state, obj.id, false);
    setState(next);
    setHint('');
    play('tap');
    if (!isPouchFull(next)) {
      announce(`Stone added to your pouch. ${collectedCount(next)} of ${next.required}.`);
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, obj: StreamObject) => {
    dragStart.current = { id: obj.id, x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>, obj: StreamObject) => {
    const start = dragStart.current;
    dragStart.current = null;
    if (!start || start.id !== obj.id) return;
    const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
    // A drag counts as selecting the object. Taps are handled by onClick.
    if (moved > DRAG_THRESHOLD_PX) select(obj);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, obj: StreamObject) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(obj);
    }
  };

  return (
    <div className="flex flex-col gap-3" data-testid="stone-game">
      <p className="text-center text-xl font-bold" data-testid="pouch-count">
        <span aria-hidden="true">👝 </span>
        Pouch: {count} of {requiredStones}
      </p>

      <div
        className="play-area flex flex-wrap items-center justify-center gap-3 rounded-3xl bg-sky-soft p-4"
        role="group"
        aria-label="Stream with stones"
      >
        {objects.map((obj) => {
          const inPouch = !obj.isDistraction && state.collected.includes(obj.id);
          return (
            <button
              key={obj.id}
              type="button"
              data-testid={obj.id}
              aria-label={inPouch ? `${obj.label}, in your pouch` : obj.label}
              aria-disabled={inPouch || undefined}
              className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-md aria-disabled:opacity-50"
              onClick={() => select(obj)}
              onPointerDown={(e) => onPointerDown(e, obj)}
              onPointerUp={(e) => onPointerUp(e, obj)}
              onKeyDown={(e) => onKeyDown(e, obj)}
            >
              <span aria-hidden="true">{obj.emoji}</span>
              {inPouch && (
                <span aria-hidden="true" className="absolute -right-1 -top-1 text-lg">
                  ✅
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="min-h-8 text-center text-lg" data-testid="stone-message">
        {full ? 'Wonderful! You collected all the stones!' : hint}
      </p>
    </div>
  );
}
