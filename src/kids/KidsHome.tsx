import { motion, useReducedMotion } from 'framer-motion';
import type { ProgressRecord } from '../progress/progress';
import { encouragementForDay, levelFor, verseForDay } from './daily';
import { Sparkles } from './Sparkles';
import { PetLamb } from './pet/PetLamb';
import { Feelings } from './feelings/Feelings';
import { loadPet } from './pet/pet';
import { Bubble, KidsHeader, stagger } from './ui';
import { Icon, IconBadge, type IconName } from '../icons/Icon';

export type HubSection = 'lesson' | 'together' | 'explore' | 'games' | 'journey' | 'sunday' | 'reels' | 'sing';

interface Tile {
  id: HubSection;
  icon: IconName;
  title: string;
  text: string;
  color: string;
}

/** Left page and right page of the open Bible. */
const LEFT: Tile[] = [
  { id: 'lesson', icon: 'lesson', title: 'What lesson today?', text: 'Let God’s Word surprise you with a story.', color: '#ffe3a3' },
  { id: 'explore', icon: 'map', title: 'Explore the Bible', text: 'Pick a book and learn at your own pace.', color: '#d9ead0' },
  { id: 'sing', icon: 'heart', title: 'Sing together', text: 'A grown-up leads, you sing and do the moves!', color: '#fde7b0' },
  { id: 'journey', icon: 'steps', title: 'My journey', text: 'See the stories you finished and your badges.', color: '#f6d6c8' },
];
const RIGHT: Tile[] = [
  { id: 'together', icon: 'together', title: 'Sunday school play', text: 'Play with your class at Sunday school. Your teacher starts it.', color: '#d5e6ee' },
  { id: 'games', icon: 'games', title: 'Games', text: 'Herd sheep, spin the sling, make light!', color: '#e6dcf3' },
  { id: 'sunday', icon: 'church', title: 'Get ready for Sunday', text: 'Your class’s week, one short day at a time.', color: '#fbe0ea' },
];

function TileButton({ tile }: { tile: Tile & { onOpen: () => void } }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <motion.li variants={reduced ? undefined : stagger.item} className="list-none">
      <motion.button
        type="button"
        onClick={tile.onOpen}
        data-testid={`hub-${tile.id}`}
        className="flex h-full w-full flex-col items-start gap-1 rounded-2xl border-[2.5px] border-ink p-3 text-left"
        style={{ background: tile.color, boxShadow: '0 4px 0 #2a2119' }}
        whileHover={reduced ? undefined : { y: -3 }}
        whileTap={reduced ? undefined : { scale: 0.95, y: 2 }}
      >
        <motion.span
          aria-hidden="true"
          className="inline-block"
          whileHover={reduced ? undefined : { rotate: [0, -10, 10, 0], transition: { duration: 0.5 } }}
        >
          <IconBadge name={tile.icon} size={26} />
        </motion.span>
        <span className="text-lg font-black leading-tight">{tile.title}</span>
        <span className="text-[1rem] font-semibold leading-snug text-[#4a3b2c]">{tile.text}</span>
      </motion.button>
    </motion.li>
  );
}

/**
 * The kids' home: an open Bible with a spine down the middle. Each page holds
 * three big tiles. On a phone the two pages sit side by side like a real book.
 */
export function KidsHome({
  progress,
  onOpen,
  onSwitch,
}: {
  progress: ProgressRecord;
  onOpen: (s: HubSection) => void;
  onSwitch: () => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const lv = levelFor(progress.badges.length);
  const verse = verseForDay();
  const page = (tiles: Tile[], side: 'left' | 'right') => (
    <motion.ul
      className={`m-0 grid content-start gap-3 p-2 sm:p-4 ${side === 'left' ? 'pr-3 sm:pr-6' : 'pl-3 sm:pl-6'}`}
      variants={reduced ? undefined : stagger.container}
      initial={reduced ? undefined : 'hidden'}
      animate={reduced ? undefined : 'show'}
    >
      {tiles.map((t) => (
        <TileButton key={t.id} tile={{ ...t, onOpen: () => onOpen(t.id) }} />
      ))}
    </motion.ul>
  );

  return (
    <div className="flex flex-col gap-5">
      <KidsHeader title="Omnes" focusKey="kids-home" />
      <Bubble>
        {encouragementForDay()} What shall we do with God’s Word today?
      </Bubble>
      <Feelings />
      <PetLamb pet={loadPet()} />
      <div className="flex items-center gap-3 rounded-2xl border-[2.5px] border-ink bg-[#fff4dc] px-4 py-2" data-testid="kid-level">
        <Icon name="medal" size={30} />
        <span className="flex-1 font-black">
          Level {lv.level}: {lv.name}
        </span>
        <button type="button" className="btn-secondary px-3 text-base" onClick={() => onOpen('journey')}>
          My journey
        </button>
      </div>

      <motion.button
        type="button"
        data-testid="hub-reels"
        onClick={() => onOpen('reels')}
        className="relative flex items-center gap-4 overflow-hidden rounded-[1.75rem] border-[3px] border-ink p-4 text-left text-white"
        style={{ background: 'linear-gradient(135deg, #2a2119, #8a4520 60%, #c78a2c)', boxShadow: '0 6px 0 #2a2119' }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
      >
        <motion.span
          className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-2 border-white/80 bg-white/15"
          animate={reduced ? undefined : { scale: [1, 1.1, 1] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        >
          <Icon name="play" size={34} />
        </motion.span>
        <span>
          <span className="block text-2xl font-black">Bible Reels</span>
          <span className="block font-semibold">Swipe through verses read aloud</span>
        </span>
      </motion.button>

      <motion.section
        aria-label="Open Bible"
        className="relative grid grid-cols-2 rounded-[1.75rem] border-[3px] border-ink bg-parchment py-3"
        style={{ boxShadow: '0 6px 0 #2a2119' }}
        initial={reduced ? undefined : { rotateX: 25, opacity: 0, y: 30 }}
        animate={reduced ? undefined : { rotateX: 0, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 20 }}
      >
        <Sparkles count={8} className="absolute inset-0" />
        {/* The spine */}
        <span
          aria-hidden="true"
          data-testid="book-spine"
          className="pointer-events-none absolute bottom-0 left-1/2 top-0 w-5 -translate-x-1/2"
          style={{
            background:
              'linear-gradient(90deg, rgba(42,33,25,0) 0%, rgba(42,33,25,0.18) 40%, rgba(138,69,32,0.55) 50%, rgba(42,33,25,0.18) 60%, rgba(42,33,25,0) 100%)',
          }}
        />
        {page(LEFT, 'left')}
        {page(RIGHT, 'right')}
      </motion.section>

      <figure className="verse-scroll m-0">
        <p className="m-0 font-bold">Verse of the day</p>
        <blockquote className="m-0 font-serif text-lg italic" data-testid="daily-verse">
          “{verse.text}”
        </blockquote>
        <figcaption className="mt-1 text-right font-bold">{verse.ref}</figcaption>
      </figure>

      <button type="button" className="btn-secondary self-center text-base" onClick={onSwitch}>
        <Icon name="switch" size={22} /> Not a kid? Switch section
      </button>
    </div>
  );
}
