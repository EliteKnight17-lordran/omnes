/**
 * The kids' daily verse, encouraging words, and level. All fixed lists, picked by
 * the date or by progress: nothing random decides a reward. Verses are short
 * World English Bible lines with "the LORD".
 */
export const DAILY_VERSES: { text: string; ref: string }[] = [
  { text: 'Let the little children come to me.', ref: 'Matthew 19:14' },
  { text: 'The LORD is my shepherd: I shall lack nothing.', ref: 'Psalm 23:1' },
  { text: 'When I am afraid, I will put my trust in you.', ref: 'Psalm 56:3' },
  { text: 'Your word is a lamp to my feet, and a light for my path.', ref: 'Psalm 119:105' },
  { text: 'I can do all things through Christ, who strengthens me.', ref: 'Philippians 4:13' },
  { text: 'Be kind to one another.', ref: 'Ephesians 4:32' },
  { text: 'This is the day that the LORD has made. We will rejoice and be glad in it!', ref: 'Psalm 118:24' },
  { text: 'Give thanks to the LORD, for he is good.', ref: 'Psalm 136:1' },
  { text: 'God is love.', ref: '1 John 4:8' },
  { text: 'Children, obey your parents in the Lord, for this is right.', ref: 'Ephesians 6:1' },
];

export const ENCOURAGEMENTS = [
  'You are a child of God! 💛',
  'Jesus loves you so much! ❤️',
  'God made you wonderful. 🌟',
  'You are never alone. God is with you. 🕊️',
  'God has a good plan for you. 🌈',
  'You are precious in God’s eyes. 💎',
  'Jesus is your Good Shepherd. 🐑',
];

/** Same verse all day; a new one tomorrow. */
export function verseForDay(date: Date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  return DAILY_VERSES[day % DAILY_VERSES.length];
}

export function encouragementForDay(date: Date = new Date()) {
  return ENCOURAGEMENTS[(date.getDate() + date.getMonth()) % ENCOURAGEMENTS.length];
}

export const LEVELS = ['Little Lamb', 'Young Shepherd', 'Brave Helper', 'Bible Explorer', 'Light of the World'];

/** One level for every story finished; the last level stays. Stars count toward the next one. */
export function levelFor(storiesDone: number) {
  const index = Math.min(storiesDone, LEVELS.length - 1);
  return { level: index + 1, name: LEVELS[index], next: LEVELS[index + 1] ?? null };
}
