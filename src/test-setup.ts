import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

// Screens and scenes are stored in window.history; start every test fresh.
afterEach(() => {
  if (typeof window !== 'undefined') window.history.replaceState(null, '');
});
