/**
 * Sing together: songs a grown-up leads and children follow, line by line.
 * These are short original songs written for Omnes (free to use). A church's
 * worship ministry can add its own songs here, but only songs it has the right
 * to show (public domain, or covered by the church's song licence).
 */
export interface Song {
  id: string;
  title: string;
  /** Beats per minute for the bouncing dot. Grown-ups can go slower or faster. */
  bpm: number;
  /** One line per screen. An optional action shows a simple move to do. */
  lines: { text: string; action?: 'clap' | 'hands-up' | 'heart' | 'march' }[];
}

export const SONGS: Song[] = [
  {
    id: 'god-made-me',
    title: 'God Made Me',
    bpm: 96,
    lines: [
      { text: 'God made the sun and God made the sea', action: 'hands-up' },
      { text: 'God made the birds and God made me!', action: 'clap' },
      { text: 'I am loved, I am known', action: 'heart' },
      { text: 'I am never ever alone!', action: 'clap' },
    ],
  },
  {
    id: 'brave-like-david',
    title: 'Brave Like David',
    bpm: 108,
    lines: [
      { text: 'When the giant is big and I feel small', action: 'march' },
      { text: 'I will trust in God, who is over all', action: 'hands-up' },
      { text: 'Five smooth stones and a happy heart', action: 'clap' },
      { text: 'The battle is the Lord’s, right from the start!', action: 'hands-up' },
    ],
  },
  {
    id: 'good-shepherd',
    title: 'My Good Shepherd',
    bpm: 84,
    lines: [
      { text: 'Jesus is my Shepherd, He knows my name', action: 'heart' },
      { text: 'When I wander off, He looks for me the same', action: 'march' },
      { text: 'He carries me home, He holds me near', action: 'heart' },
      { text: 'With my Good Shepherd, I have no fear!', action: 'clap' },
    ],
  },
];
