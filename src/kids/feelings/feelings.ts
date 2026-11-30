/**
 * "Kumusta ka?" A child taps how they feel and gets kind words, a short Bible
 * line, and a tiny prayer. Fixed text only: no chat, no AI, nothing saved.
 * Bible lines are World English Bible wording with "the LORD" (public domain).
 */
export interface Feeling {
  id: string;
  en: string;
  tl: string;
  /** Face colour on the button. */
  color: string;
  mouth: 'smile' | 'frown' | 'o' | 'flat' | 'wobble';
  comfort: string;
  verse: { text: string; ref: string };
  prayer: string;
  /** Gently suggest talking to a trusted grown-up. */
  tellGrownUp?: boolean;
}

export const FEELINGS: Feeling[] = [
  {
    id: 'happy',
    en: 'Happy',
    tl: 'Masaya',
    color: '#ffd56b',
    mouth: 'smile',
    comfort: 'Yay! God loves to see you happy. Say thank You to Him!',
    verse: { text: 'Rejoice in the Lord always! Again I will say, “Rejoice!”', ref: 'Philippians 4:4' },
    prayer: 'Thank You, God, for this happy day. Amen.',
  },
  {
    id: 'sad',
    en: 'Sad',
    tl: 'Malungkot',
    color: '#9cc3e6',
    mouth: 'frown',
    comfort: 'It is okay to feel sad. Jesus cried too. He is close to you right now.',
    verse: { text: 'The LORD is near to those who have a broken heart, and saves those who have a crushed spirit.', ref: 'Psalm 34:18' },
    prayer: 'Jesus, please hold me close and help my heart feel better. Amen.',
    tellGrownUp: true,
  },
  {
    id: 'scared',
    en: 'Scared',
    tl: 'Takot',
    color: '#c9b6e4',
    mouth: 'o',
    comfort: 'God is bigger than anything that scares you. You can trust Him.',
    verse: { text: 'When I am afraid, I will put my trust in you.', ref: 'Psalm 56:3' },
    prayer: 'God, when I am afraid, I trust You. Please keep me safe. Amen.',
    tellGrownUp: true,
  },
  {
    id: 'angry',
    en: 'Angry',
    tl: 'Galit',
    color: '#f2a08a',
    mouth: 'flat',
    comfort: 'Take three slow breaths. God can help you be gentle, even when you are upset.',
    verse: { text: 'A gentle answer turns away wrath, but a harsh word stirs up anger.', ref: 'Proverbs 15:1' },
    prayer: 'God, please calm my heart and help me be kind. Amen.',
  },
  {
    id: 'lonely',
    en: 'Lonely',
    tl: 'Nag-iisa',
    color: '#b9d9a8',
    mouth: 'wobble',
    comfort: 'You are never alone. Jesus is always with you, and He is your friend.',
    verse: { text: 'Behold, I am with you always, even to the end of the age.', ref: 'Matthew 28:20' },
    prayer: 'Jesus, thank You for being my friend who never leaves. Amen.',
    tellGrownUp: true,
  },
];
