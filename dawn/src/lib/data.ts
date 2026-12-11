// All content is original copy, written for Dawn.

export type Slot = 'morning' | 'afternoon' | 'evening';
export const SLOTS: Slot[] = ['morning', 'afternoon', 'evening'];
export const SLOT_META: Record<Slot, { label: string; emoji: string; color: string; time: string }> = {
  morning: { label: 'Morning Ritual', emoji: '🌅', color: '#F2A93B', time: '7:00' },
  afternoon: { label: 'Afternoon Ritual', emoji: '🌤️', color: '#EC6F4A', time: '13:00' },
  evening: { label: 'Evening Ritual', emoji: '🌙', color: '#5B6FD6', time: '21:30' },
};

export type Habit = { id: string; name: string; emoji: string; minutes: number; slot: Slot; tip: string };

export const HABITS: Habit[] = [
  { id: 'water', name: 'Drink water', emoji: '💧', minutes: 1, slot: 'morning', tip: 'A full glass before anything else. Your body just went 8 hours without it.' },
  { id: 'daylight', name: 'Get daylight', emoji: '☀️', minutes: 2, slot: 'morning', tip: 'Open the curtains or step outside. Morning light tells your body clock the day has started.' },
  { id: 'bed', name: 'Make the bed', emoji: '🛏️', minutes: 2, slot: 'morning', tip: 'A finished task in the first five minutes. The day starts with a win.' },
  { id: 'breakfast', name: 'Eat a good breakfast', emoji: '🥣', minutes: 15, slot: 'morning', tip: 'Protein and something fresh. Sit down for it if you can.' },
  { id: 'move', name: 'Move your body', emoji: '🏃', minutes: 10, slot: 'morning', tip: 'Anything that raises your heart rate counts. Start with five minutes.' },
  { id: 'stretch', name: 'Stretch', emoji: '🤸', minutes: 5, slot: 'morning', tip: 'Neck, shoulders, back, hips. Slow and easy.' },
  { id: 'breathe', name: 'Breathe and meditate', emoji: '🧘', minutes: 5, slot: 'morning', tip: 'Breathe in for 4, hold for 4, out for 6. When your mind wanders, come back to the breath.' },
  { id: 'priorities', name: 'Set 3 priorities', emoji: '🎯', minutes: 3, slot: 'morning', tip: 'If you only did three things today, which three would make it a good day?' },
  { id: 'vitamins', name: 'Take vitamins', emoji: '💊', minutes: 1, slot: 'morning', tip: 'Keep them next to your water glass so one habit cues the other.' },
  { id: 'focus', name: 'Deep-focus block', emoji: '⏱️', minutes: 25, slot: 'afternoon', tip: 'One task, phone in another room, 25 minutes. Then a short break.' },
  { id: 'walk', name: 'Walk outside', emoji: '🚶', minutes: 15, slot: 'afternoon', tip: 'A walk after lunch softens the afternoon dip.' },
  { id: 'snack', name: 'Healthy snack', emoji: '🍎', minutes: 5, slot: 'afternoon', tip: 'Fruit, nuts or yogurt beats the vending machine.' },
  { id: 'tidy', name: 'Tidy one space', emoji: '🧹', minutes: 10, slot: 'afternoon', tip: 'One drawer, one desk, one corner. Small and finished.' },
  { id: 'reach', name: 'Reach out to someone', emoji: '💬', minutes: 5, slot: 'afternoon', tip: 'Send a message to someone you have been thinking about.' },
  { id: 'read', name: 'Read', emoji: '📖', minutes: 15, slot: 'evening', tip: 'Paper is better than a screen at night. Ten pages is enough.' },
  { id: 'journal', name: 'Journal', emoji: '✍️', minutes: 5, slot: 'evening', tip: 'One sentence counts. What happened today and how did it feel?' },
  { id: 'gratitude', name: 'Write 3 good things', emoji: '🙏', minutes: 3, slot: 'evening', tip: 'Three small things that went well today, and why.' },
  { id: 'screens', name: 'Screens off', emoji: '📵', minutes: 1, slot: 'evening', tip: 'Put the phone on charge outside the bedroom, 30 minutes before bed.' },
  { id: 'skincare', name: 'Skincare and floss', emoji: '🪥', minutes: 5, slot: 'evening', tip: 'Care for the body you live in. It is a small kindness.' },
  { id: 'celebrate', name: 'Celebrate a win', emoji: '🎉', minutes: 1, slot: 'evening', tip: 'Name one thing you did well today. Say it out loud.' },
];
export const habitById = (id: string) => HABITS.find((h) => h.id === id);

export type JourneyStep =
  | { kind: 'habit'; title: string; letter: string; habit: string; days: number }
  | { kind: 'action'; title: string; letter: string; action: string };

export type Journey = { id: string; name: string; emoji: string; tagline: string; colors: [string, string]; steps: JourneyStep[] };

export const JOURNEYS: Journey[] = [
  {
    id: 'spark', name: 'Morning Spark', emoji: '⚡', tagline: 'Wake up with more energy', colors: ['#F7B24A', '#E8487D'],
    steps: [
      { kind: 'habit', title: 'Your first win of the day', habit: 'water', days: 3,
        letter: 'Most of us start the day already behind, reaching for the phone before our feet touch the floor. We will start with something much smaller. Tomorrow morning, drink one glass of water. That is the whole task. It is small on purpose: a habit you can keep on your worst day is worth more than one you only keep on your best. Do it three days and the next step opens.' },
      { kind: 'habit', title: 'Let the light in', habit: 'daylight', days: 3,
        letter: 'You have a first win. Now we attach a second one to it. After your water, open the curtains or step outside for two minutes. Daylight in the morning is one of the strongest signals your body clock gets. Water, then light. Each habit becomes the cue for the next.' },
      { kind: 'habit', title: 'Fuel, not just caffeine', habit: 'breakfast', days: 3,
        letter: 'Energy you feel at 3pm is often decided at 8am. Add a real breakfast after your light: something with protein, eaten sitting down. Notice how your afternoon changes this week.' },
      { kind: 'habit', title: 'Wake up the body', habit: 'move', days: 3,
        letter: 'Your ritual now has three anchors. Add five minutes of movement: a brisk walk, jumping jacks, a dance in the kitchen. It does not need to be a workout. Movement is what turns being awake into feeling awake.' },
      { kind: 'action', title: 'Design your ideal morning', action: 'Write down what a perfect morning looks like for you, and set the time your ritual starts.',
        letter: 'Look at what you have built: water, light, food, movement. This is your morning now. Take five minutes to picture the ideal version and write it down. You have already proved you can build it, one small step at a time.' },
    ],
  },
  {
    id: 'winddown', name: 'Wind Down', emoji: '🌙', tagline: 'Sleep deeper, wake rested', colors: ['#5B6FD6', '#2B1B4F'],
    steps: [
      { kind: 'action', title: 'Sleep starts in the morning', action: 'Pick a bedtime you can keep every night this week, weekends included.',
        letter: 'Good nights are built across the whole day, but they all start with one decision: a fixed time. Your body loves a rhythm. Pick a bedtime you can actually keep, and protect it like an appointment.' },
      { kind: 'habit', title: 'The screen curfew', habit: 'screens', days: 3,
        letter: 'Thirty minutes before bed, the phone goes on charge, outside the bedroom if you can. The light matters, but what matters more is the endless feed that keeps your mind switched on. Three nights, and the next step opens.' },
      { kind: 'habit', title: 'End on something good', habit: 'gratitude', days: 3,
        letter: 'A worried mind keeps the body awake. Before bed, write three good things from your day. They can be tiny: a good coffee, a kind message. You are teaching your brain to look for what went right.' },
      { kind: 'habit', title: 'Pages, not pixels', habit: 'read', days: 3,
        letter: 'Replace the scroll with ten pages of a paper book. Reading gives the mind somewhere calm to go while the body gets ready to rest.' },
      { kind: 'habit', title: 'Breathe into sleep', habit: 'breathe', days: 3,
        letter: 'The last piece is your breath. In bed, breathe in for 4, hold for 7, out for 8. A few rounds slows the heart and quiets the mind. Your evening ritual is complete.' },
    ],
  },
  {
    id: 'clear', name: 'Clear Mind', emoji: '🎯', tagline: 'Focus on what matters', colors: ['#3BB3A5', '#2F5FA8'],
    steps: [
      { kind: 'habit', title: 'Attention is a muscle', habit: 'priorities', days: 3,
        letter: 'Busy and productive are not the same thing. Every morning, before you open email, write down the three things that would make today a good day. Then you know what to protect.' },
      { kind: 'habit', title: 'One block of deep work', habit: 'focus', days: 3,
        letter: 'Pick one of your three priorities and give it 25 minutes of undivided attention. Phone in another room, one tab open. It will feel uncomfortable at first. That is the muscle working.' },
      { kind: 'action', title: 'Silence the noise', action: 'Turn off notifications for every app that is not a real person trying to reach you.',
        letter: 'Every buzz is someone else deciding what you think about next. Go through your phone settings and silence everything that is not a human who needs you. It takes ten minutes and gives you back hours.' },
      { kind: 'habit', title: 'Reset between blocks', habit: 'walk', days: 3,
        letter: 'Focus needs recovery. After your deep-work block, walk outside for fifteen minutes. No podcast, no calls. Let your mind wander. That is when ideas arrive.' },
      { kind: 'action', title: 'The weekly review', action: 'Spend 15 minutes looking back at your week: what moved, what got stuck, what matters next week.',
        letter: 'You now have a daily system: priorities, deep work, recovery. Close the loop once a week. Look back, then look ahead. This is how small days add up to a big year.' },
    ],
  },
  {
    id: 'kind', name: 'Kind to Me', emoji: '💖', tagline: 'Self-care that sticks', colors: ['#F28AB2', '#9A5BD6'],
    steps: [
      { kind: 'habit', title: 'Small care, every day', habit: 'skincare', days: 3,
        letter: 'Self-care is not a spa day once a month. It is small, ordinary care, every day. Start with your evening skincare and floss. Five minutes that say: I am worth looking after.' },
      { kind: 'habit', title: 'One honest sentence', habit: 'journal', days: 3,
        letter: 'Write one sentence each evening about how you feel. Not what you did, how you feel. Naming a feeling makes it easier to carry.' },
      { kind: 'habit', title: 'You are not alone', habit: 'reach', days: 3,
        letter: 'Connection is one of the strongest predictors of wellbeing. Each afternoon, send a message to someone. A memory, a question, a thank you.' },
      { kind: 'habit', title: 'A calmer space', habit: 'tidy', days: 3,
        letter: 'Your space talks to you all day. Tidy one small area each afternoon. A clear surface makes room in your head too.' },
      { kind: 'action', title: 'A letter to future you', action: 'Write a short letter to yourself one year from now. What do you hope they feel?',
        letter: 'You have built a routine of care. Now write to the person you are becoming. Tell them what you are working on, and why. Keep the letter somewhere safe.' },
    ],
  },
  {
    id: 'move', name: 'Move More', emoji: '🏃', tagline: 'Build a body you enjoy living in', colors: ['#5CC46A', '#2E8F7A'],
    steps: [
      { kind: 'habit', title: 'Start with water', habit: 'water', days: 3,
        letter: 'Before we change how you move, we change how you start. A glass of water on waking: it is easy, and it is a promise kept. Promises kept build momentum.' },
      { kind: 'habit', title: 'Five minutes counts', habit: 'move', days: 3,
        letter: 'Five minutes of movement every morning. Not thirty, five. The goal this week is not fitness, it is showing up. Showing up is the habit.' },
      { kind: 'habit', title: 'Walk it off', habit: 'walk', days: 3,
        letter: 'Add a walk in the afternoon. Walking is the most underrated exercise there is: gentle on the body, good for the mind.' },
      { kind: 'habit', title: 'Eat for energy', habit: 'snack', days: 3,
        letter: 'Swap one afternoon snack for something fresh. No diet, no rules, one swap.' },
      { kind: 'action', title: 'Plan a joyful move', action: 'Pick one activity you actually enjoy (dancing, swimming, hiking, a class) and put it in your calendar this week.',
        letter: 'The best exercise is the one you look forward to. You have the daily basics. Now add something you love.' },
    ],
  },
];
export const journeyById = (id: string) => JOURNEYS.find((j) => j.id === id) ?? JOURNEYS[0];
