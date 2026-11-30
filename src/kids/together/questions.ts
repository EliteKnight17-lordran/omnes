/** Questions for Play together, from the stories in the app. Reviewed against the stories' Bible text. */
export interface Question {
  q: string;
  choices: { emoji: string; text: string }[];
  /** Index of the right choice. */
  answer: number;
  /** Where to read it. */
  ref: string;
}

export const QUESTIONS: Question[] = [
  { q: 'What did God make on the first day?', choices: [{ emoji: '✨', text: 'Light' }, { emoji: '🐟', text: 'Fish' }, { emoji: '🌳', text: 'Trees' }], answer: 0, ref: 'Genesis 1:3' },
  { q: 'What did God do on the seventh day?', choices: [{ emoji: '🐘', text: 'Made animals' }, { emoji: '😴', text: 'Rested' }, { emoji: '🌊', text: 'Made the sea' }], answer: 1, ref: 'Genesis 2:2' },
  { q: 'Whose image are people made in?', choices: [{ emoji: '🦁', text: 'A lion' }, { emoji: '⭐', text: 'The stars' }, { emoji: '🙏', text: "God's image" }], answer: 2, ref: 'Genesis 1:27' },
  { q: 'When God looked at everything He made, what did He see?', choices: [{ emoji: '💛', text: 'It was very good' }, { emoji: '😢', text: 'It was sad' }, { emoji: '🌑', text: 'It was dark' }], answer: 0, ref: 'Genesis 1:31' },
  { q: 'What did God make to light the night?', choices: [{ emoji: '🔥', text: 'A fire' }, { emoji: '🌙', text: 'The moon and stars' }, { emoji: '💡', text: 'A lamp' }], answer: 1, ref: 'Genesis 1:16' },
  { q: 'What was David\'s job when he was young?', choices: [{ emoji: '🐑', text: 'Shepherd' }, { emoji: '👑', text: 'King' }, { emoji: '🎣', text: 'Fisherman' }], answer: 0, ref: '1 Samuel 16:11' },
  { q: 'What does God look at?', choices: [{ emoji: '💪', text: 'How strong we are' }, { emoji: '👕', text: 'Our clothes' }, { emoji: '❤️', text: 'Our heart' }], answer: 2, ref: '1 Samuel 16:7' },
  { q: 'How many smooth stones did David pick up?', choices: [{ emoji: '3️⃣', text: 'Three' }, { emoji: '5️⃣', text: 'Five' }, { emoji: '🔟', text: 'Ten' }], answer: 1, ref: '1 Samuel 17:40' },
  { q: 'Why did David not wear King Saul\'s armor?', choices: [{ emoji: '🏋️', text: 'It was too heavy' }, { emoji: '🎨', text: 'He did not like the color' }, { emoji: '🛌', text: 'He was sleepy' }], answer: 0, ref: '1 Samuel 17:39' },
  { q: 'Who did David say the battle belongs to?', choices: [{ emoji: '🗡️', text: 'The soldiers' }, { emoji: '🙏', text: 'The LORD' }, { emoji: '🧍', text: 'Goliath' }], answer: 1, ref: '1 Samuel 17:47' },
  { q: 'What did David use to throw the stone?', choices: [{ emoji: '🏹', text: 'A bow' }, { emoji: '🪃', text: 'A boomerang' }, { emoji: '🌀', text: 'A sling' }], answer: 2, ref: '1 Samuel 17:49' },
  { q: 'Who helped David?', choices: [{ emoji: '🙏', text: 'God' }, { emoji: '🧙', text: 'A wizard' }, { emoji: '🦸', text: 'A superhero' }], answer: 0, ref: '1 Samuel 17:37' },
];
