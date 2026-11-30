/**
 * Bible Reels: short vertical clips. Each reel tells a tiny story in a few
 * caption "beats" (our own simple retelling), then ends on a Bible line.
 * Bible lines are World English Bible wording with "the LORD" (public domain).
 * Add a reel by adding an entry here; the screen needs no change.
 */
import type { IconName } from '../../icons/Icon';

export interface Reel {
  id: string;
  /** Short title on top of the clip. */
  title: string;
  /** Short story captions read before the verse. Our words, not Scripture. */
  beats: string[];
  /** The Bible line the reel ends on, read aloud and shown word by word. */
  line: string;
  ref: string;
  icon: IconName;
  /** Small icons that drift across the clip, for movement. */
  floaters: IconName[];
  /** Two background colors for the moving gradient. */
  colors: [string, string];
}

export const REELS: Reel[] = [
  {
    id: 'light', title: 'Let there be light', icon: 'sun', floaters: ['sun', 'garden'], colors: ['#0b0a14', '#c78a2c'],
    beats: ['In the beginning, everything was dark.', 'Then God spoke.'],
    line: 'God said, “Let there be light,” and there was light.', ref: 'Genesis 1:3',
  },
  {
    id: 'image', title: 'Made by God', icon: 'child', floaters: ['heart', 'child'], colors: ['#6b3416', '#c9705a'],
    beats: ['God made the stars, the seas, and the animals.', 'Then God made people, and that means you!'],
    line: 'God created man in his own image.', ref: 'Genesis 1:27',
  },
  {
    id: 'rainbow', title: 'A rainbow promise', icon: 'ark', floaters: ['ark', 'heart'], colors: ['#1f3b5a', '#7d9a6a'],
    beats: ['Noah listened to God and built the ark.', 'After the rain, God made a promise.'],
    line: 'I set my rainbow in the cloud.', ref: 'Genesis 9:13',
  },
  {
    id: 'shepherd', title: 'My Shepherd', icon: 'lamb', floaters: ['lamb', 'garden'], colors: ['#2f4a2c', '#7d9a6a'],
    beats: ['A shepherd knows every sheep by name.', 'Jesus knows you, and takes care of you.'],
    line: 'The LORD is my shepherd: I shall lack nothing.', ref: 'Psalm 23:1',
  },
  {
    id: 'heart', title: 'God sees the heart', icon: 'heart', floaters: ['heart', 'child'], colors: ['#4a2445', '#a8566e'],
    beats: ['Samuel looked for a new king.', 'God picked David, the youngest one!'],
    line: 'Man looks at the outward appearance, but the LORD looks at the heart.', ref: '1 Samuel 16:7',
  },
  {
    id: 'battle', title: 'Brave like David', icon: 'sling', floaters: ['stone', 'sling'], colors: ['#2a2119', '#8a4520'],
    beats: ['A giant shouted, and everyone was scared.', 'David trusted God and stepped forward.'],
    line: 'The battle is the LORD’s.', ref: '1 Samuel 17:47',
  },
  {
    id: 'lions', title: 'Safe with the lions', icon: 'lock', floaters: ['heart', 'sun'], colors: ['#3a2a14', '#c78a2c'],
    beats: ['Daniel kept praying to God, every day.', 'He was put with hungry lions. But God was there.'],
    line: 'My God has sent his angel, and has shut the lions’ mouths.', ref: 'Daniel 6:22',
  },
  {
    id: 'children', title: 'Jesus loves children', icon: 'together', floaters: ['heart', 'child'], colors: ['#183a56', '#3f7ea6'],
    beats: ['Some people said, "Jesus is too busy for kids."', 'Jesus said, "No! Bring them to me!"'],
    line: 'Allow the little children to come to me!', ref: 'Mark 10:14',
  },
  {
    id: 'risen', title: 'He is alive!', icon: 'cross', floaters: ['sun', 'heart'], colors: ['#2a2119', '#e0a83a'],
    beats: ['Jesus died on the cross for us.', 'On Sunday morning, the tomb was empty!'],
    line: 'He is not here, for he has risen, just like he said.', ref: 'Matthew 28:6',
  },
  {
    id: 'lamp', title: 'A lamp for my path', icon: 'book', floaters: ['book', 'sun'], colors: ['#3a2a14', '#a8743a'],
    beats: ['When the path is dark, a lamp shows the way.', 'God’s word shows us how to live.'],
    line: 'Your word is a lamp to my feet, and a light for my path.', ref: 'Psalm 119:105',
  },
];
