import { LiveRegionProvider } from './components/LiveRegion';
import { SoundProvider } from './components/Sound';
import { Reels } from './kids/reels/Reels';
import { SingTogether } from './kids/sing/SingTogether';

/**
 * Pages the grown-ups' app opens directly, without the kids' front door:
 * /?open=reels (Bible Reels for everyone) and /?open=sing (Sing together, led by
 * a parent or teacher). Back returns to the page that opened them.
 */
export type StandalonePage = 'reels' | 'sing';

export function standalonePage(search: string): StandalonePage | null {
  const open = new URLSearchParams(search).get('open');
  return open === 'reels' || open === 'sing' ? open : null;
}

export function Standalone({ page }: { page: StandalonePage }) {
  const back = () => {
    if (history.length > 1) history.back();
    else window.location.href = '/kasama.html';
  };
  return (
    <SoundProvider>
      <LiveRegionProvider>
        {page === 'reels' ? (
          <Reels onBack={back} />
        ) : (
          <main className="mx-auto w-full max-w-2xl p-4">
            <SingTogether onBack={back} />
          </main>
        )}
      </LiveRegionProvider>
    </SoundProvider>
  );
}
