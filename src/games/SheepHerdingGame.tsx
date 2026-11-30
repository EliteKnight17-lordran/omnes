import { useEffect, useMemo, useRef, useState } from 'react';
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

  const positions = useMemo(() => sheep.map((_, i) => fieldPosition(i)), [sheep.length]);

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
          className="relative bg-meadow rounded-card border-2 border-brand-700 h-56 sm:h-64"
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
                className={`absolute flex items-center justify-center text-4xl bg-white border-2 ${
                  selected ? 'border-blue-700 border-4' : 'border-brand-700'
                } ${dragging ? 'z-10 shadow-lg' : ''}`}
                style={{
                  left: `${pos.left}%`,
                  top: `${pos.top}%`,
                  width: 56,
                  height: 56,
                  transform: dragging ? `translate(${drag!.dx}px, ${drag!.dy}px)` : undefined,
                  touchAction: 'none',
                }}
              >
                <span aria-hidden="true">🐑</span>
                {selected && (
                  <span aria-hidden="true" className="absolute -top-2 -right-2 text-base">
                    ✔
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
          aria-label={`Flock area. ${count} of ${total} sheep in the flock.${
            selectedId ? ' Activate to place the selected sheep.' : ' Select a sheep first.'
          }`}
          onClick={onFlockClick}
          className="flex flex-wrap items-center justify-center gap-1 min-h-24 p-3 bg-sky-soft text-ink border-4 border-dashed border-brand-700 rounded-card"
        >
          <span className="font-bold w-full text-center">🏡 Flock</span>
          {sheep
            .filter((s) => s.inFlock)
            .map((s) => (
              <span key={s.id} aria-hidden="true" className="text-3xl">
                🐑
              </span>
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
