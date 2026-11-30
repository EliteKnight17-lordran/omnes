/**
 * Bible Reels: short vertical clips, each a Bible line read aloud with big
 * words and a moving picture. Text is World English Bible wording with "the LORD".
 * Add a reel by adding an entry here; the screen needs no change.
 */
import type { IconName } from '../../icons/Icon';

export interface Reel {
  id: string;
  /** Short title on top of the clip. */
  title: string;
  /** What the voice reads, shown word by word. */
  line: string;
  ref: string;
  icon: IconName;
  /** Two background colors for the moving gradient. */
  colors: [string, string];
}

export const REELS: Reel[] = [
  { id: 'light', title: 'Let there be light', line: 'God said, “Let there be light,” and there was light.', ref: 'Genesis 1:3', icon: 'sun', colors: ['#1d1a3a', '#c78a2c'] },
  { id: 'image', title: 'Made by God', line: 'God created man in his own image.', ref: 'Genesis 1:27', icon: 'heart', colors: ['#6b3416', '#c9705a'] },
  { id: 'shepherd', title: 'My Shepherd', line: 'The LORD is my shepherd: I shall lack nothing.', ref: 'Psalm 23:1', icon: 'lamb', colors: ['#2f4a2c', '#7d9a6a'] },
  { id: 'heart', title: 'God sees the heart', line: 'Man looks at the outward appearance, but the LORD looks at the heart.', ref: '1 Samuel 16:7', icon: 'heart', colors: ['#4a2445', '#a8566e'] },
  { id: 'battle', title: 'Brave like David', line: 'The battle is the LORD’s.', ref: '1 Samuel 17:47', icon: 'sling', colors: ['#2a2119', '#8a4520'] },
  { id: 'children', title: 'Jesus loves children', line: 'Let the little children come to me.', ref: 'Matthew 19:14', icon: 'together', colors: ['#183a56', '#3f7ea6'] },
  { id: 'lamp', title: 'A lamp for my path', line: 'Your word is a lamp to my feet, and a light for my path.', ref: 'Psalm 119:105', icon: 'book', colors: ['#3a2a14', '#a8743a'] },
];
