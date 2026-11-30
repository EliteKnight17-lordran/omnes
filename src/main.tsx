import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { WeeklyApp } from './weekly/app/App';
import { WeeklyEntry } from './weekly/components/WeeklyEntry';
import './index.css';

// Hash routes under #/weekly, #/teacher, #/join and #/week belong to the weekly path;
// everything else is the Bible Story Quest app.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WeeklyApp
      fallback={
        <>
          <WeeklyEntry />
          <App />
        </>
      }
    />
  </StrictMode>,
);
