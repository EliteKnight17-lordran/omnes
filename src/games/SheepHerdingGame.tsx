import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sheep3D } from '../kids/Sheep3D';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useAnnounce } from '../components/LiveRegion';
import { flockCount, isFlockComplete, placeInFlock } from './sheep';
import type { SheepState } from './sheep';

export interface SheepHerdingGameProps {
  sheepCount: number;
  /** Called once when every sheep is in the flock, with an encouraging message. */
  onComplete: (message: string) => void;
}

export const SHEEP_COMPLETE_MESSAGE = 'Great job, shepherd! All the sheep are safe in the flock.';

const DRAG_THRESHOLD = 6;

/** Deterministic, spread-out field positions (percent of the field area). */
function fieldPosition(index: number): { left: number; top: number } {
  const cols = 3;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    left: 12 + col * 30 + ((row % 2) * 8),
    top: 8 + (row % 3) * 28 + (col % 2) * 6,
  };
}

/** How often the sheep wander to a new spot, and how long each walk takes. */
const WANDER_EVERY_MS = 1700;
const WALK_MS = 900;

/** A nearby spot inside the field, so the sheep keep moving but never leave it. */
export function wanderStep(
  pos: { left: number; top: number },
  random: () => number = Math.random,
): { left: number; top: number } {
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  return {
    left: clamp(pos.left + (random() - 0.5) * 36, 4, 80),
    top: clamp(pos.top + (random() - 0.5) * 34, 4, 70),
  };
}

interface DragState {
  id: string;
  startX: number;
  startY: number;
  moved: boolean;
}

export function SheepHerdingGame({ sheepCount, onComplete }: SheepHerdingGameProps) {
  const announce = useAnnounce();
  const [sheep, setSheep] = useState<SheepState[]>(() =>
    Array.from({ length: sheepCount }, (_, i) => ({ id: `sheep-${i + 1}`, inFlock: false })),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const flockRef = useRef<HTMLButtonElement | null>(null);
  const completed = useRef(false);

  const total = sheep.length;
  const count = flockCount(sheep);
  const done = isFlockComplete(sheep) && total > 0;

  const reduced = useReducedMotion() ?? false;
  const [positions, setPositions] = useState(() => sheep.map((_, i) => fieldPosition(i)));
  const [facingLeft, setFacingLeft] = useState<boolean[]>(() => sheep.map(() => false));
  const facingRef = useRef(facingLeft);
  const holdRef = useRef<{ selected: string | null; dragging: string | null }>({ selected: null, dragging: null });
  holdRef.current = { selected: selectedId, dragging: drag?.id ?? null };

  // The sheep never stand still for long: every so often each one trots to a nearby spot.
  // A sheep the child picked or is dragging waits for them. Reduced motion keeps them still.
  useEffect(() => {
    if (reduced || done) return;
    const id = window.setInterval(() => {
      const { selected, dragging } = holdRef.current;
      setPositions((cur) => {
        const turned: boolean[] = [];
        const next = cur.map((p, i) => {
          const sid = `sheep-${i + 1}`;
          if (sid === selected || sid === dragging || Math.random() < 0.3) {
            turned.push(facingRef.current[i]);
            return p;
          }
          const n = wanderStep(p);
          turned.push(n.left < p.left);
          return n;
        });
        facingRef.current = turned;
        setFacingLeft(turned);
        return next;
      });
    }, WANDER_EVERY_MS);
    return () => window.clearInterval(id);
  }, [reduced, done]);

  useEffect(() => {
    if (done && !completed.current) {
      completed.current = true;
      announce(SHEEP_COMPLETE_MESSAGE);
      onComplete(SHEEP_COMPLETE_MESSAGE);
    }
  }, [done, announce, onComplete]);

  function place(id: string) {
    const target = sheep.find((s) => s.id === id);
    if (!target || target.inFlock) return;
    const next = placeInFlock(sheep, id);
    setSheep(next);
    setSelectedId(null);
    if (!isFlockComplete(next)) {
      announce(`Sheep added to the flock. ${flockCount(next)} of ${next.length} in the flock.`);
    }
  }

  function overFlock(x: number, y: number): boolean {
    const el = flockRef.current;
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  function onPointerDown(e: ReactPointerEvent<HTMLButtonElement>, id: string) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = { id, startX: e.clientX, startY: e.clientY, moved: false };
    suppressClick.current = false;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    d.moved = true;
    setDrag({ id: d.id, dx, dy });
  }

  function endDrag(e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (!d.moved) return; // plain tap: handled by onClick
    suppressClick.current = true;
    setDrag(null); // released outside the flock returns the sheep to the field
    if (!cancelled && overFlock(e.clientX, e.clientY)) {
      place(d.id);
    } else {
      announce('Sheep returned to the field.');
    }
  }

  function onSheepClick(id: string) {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    setSelectedId((cur) => (cur === id ? null : id));
  }

  function onFlockClick() {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (selectedId) place(selectedId);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="font-bold text-lg" data-testid="flock-count">
        {count} of {total} sheep in the flock
      </p>
      <p className="text-base">
        Drag each sheep to the flock, or pick a sheep and then pick the flock.
      </p>

      <div className="play-area flex flex-col gap-3">
        <div
          className="relative overflow-hidden bg-meadow rounded-card border-2 border-brand-700 h-64 sm:h-72"
          data-testid="sheep-field"
        >
          {sheep.map((s, i) => {
            if (s.inFlock) return null;
            const pos = positions[i];
            const dragging = drag?.id === s.id;
            const selected = selectedId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                data-testid={s.id}
                aria-label={`Sheep ${i + 1}${selected ? ', selected' : ''}`}
                aria-pressed={selected}
                onClick={() => onSheepClick(s.id)}
                onPointerDown={(e) => onPointerDown(e, s.id)}
                onPointerMove={onPointerMove}
                onPointerUp={(e) => endDrag(e, false)}
                onPointerCancel={(e) => endDrag(e, true)}
                className={`absolute flex items-center justify-center rounded-full bg-transparent ${
                  selected ? 'ring-4 ring-blue-700' : ''
                } ${dragging ? 'z-10 scale-110' : ''}`}
                style={{
                  left: `${pos.left}%`,
                  top: `${pos.top}%`,
                  width: 64,
                  height: 64,
                  transform: dragging ? `translate(${drag!.dx}px, ${drag!.dy}px)` : undefined,
                  transition: dragging || reduced ? undefined : `left ${WALK_MS}ms ease-in-out, top ${WALK_MS}ms ease-in-out`,
                  touchAction: 'none',
                }}
              >
                <motion.span
                  aria-hidden="true"
                  className="inline-block"
                  animate={reduced || dragging ? undefined : { y: [0, -5, 0] }}
                  transition={{ duration: 0.45, repeat: Infinity, repeatDelay: 0.9 + i * 0.2 }}
                >
                  <Sheep3D size={60} flip={!facingLeft[i]} />
                </motion.span>
                {selected && (
                  <span aria-hidden="true" className="absolute -top-2 -right-2 text-base">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          ref={flockRef}
          type="button"
          data-testid="flock-area"
          aria-label={`Sheepfold. ${count} of ${total} sheep in the flock.${
            selectedId ? ' Activate to place the selected sheep.' : ' Select a sheep first.'
          }`}
          onClick={onFlockClick}
          className="flex flex-wrap items-center justify-center gap-1 min-h-24 p-3 bg-[#eadbb5] text-ink border-4 border-double border-[#7a4f22] rounded-card"
        >
          <span className="font-bold w-full text-center">Sheepfold</span>
          {sheep
            .filter((s) => s.inFlock)
            .map((s) => (
              <motion.span
                key={s.id}
                aria-hidden="true"
                className="inline-block"
                initial={reduced ? undefined : { scale: 0, y: -40 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 380, damping: 14 }}
              >
                <Sheep3D size={40} />
              </motion.span>
            ))}
        </button>
      </div>

      {done && (
        <p className="font-bold text-lg" role="status" data-testid="sheep-success">
          🎉 {SHEEP_COMPLETE_MESSAGE}
        </p>
      )}
    </div>
  );
}
