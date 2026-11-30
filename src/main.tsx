import { StrictMode, useState } from 'react';
import { Intro, introSeen } from './intro/Intro';
import { createRoot } from 'react-dom/client';
import App from './App';
import { WeeklyApp } from './weekly/app/App';
import { Standalone, standalonePage } from './Standalone';
import './index.css';

// Hash routes under #/weekly, #/teacher, #/join and #/week belong to the weekly path;
// everything else is the kids' Bible app.
// /?open=reels and /?open=sing are opened straight from the grown-ups' app.
const page = standalonePage(window.location.search);
// The opening ("Let there be light") plays once per visit, before the front door.
function Root() {
  const [intro, setIntro] = useState(() => !page && !introSeen());
  if (page) return <Standalone page={page} />;
  return (
    <>
      <WeeklyApp fallback={<App />} />
      {intro && <Intro onDone={() => setIntro(false)} />}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
