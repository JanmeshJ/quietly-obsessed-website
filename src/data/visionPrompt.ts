/**
 * The 2027 vision board prompt. `buildVisionPrompt` turns the visitor's answers
 * into the finished text. Answers are wrapped in MARK characters so the page can
 * highlight them; `plainPrompt` removes the marks before copying.
 */

export type TrackBy = 'steps' | 'number' | 'week';
export type VisionLook = 'botanical' | 'daydream' | 'midnight';
export type VisionTool = 'chat' | 'builder' | 'code';

export interface VisionGoal {
  id: string;
  title: string;
  area: string;
  track: TrackBy;
  detail: string;
  by: string;
}

export interface VisionAnswers {
  name: string;
  word: string;
  feelings: string;
  goals: VisionGoal[];
  build: string;
  quit: string;
  dates: string;
  minutes: string;
  look: VisionLook;
  effect: string;
  tone: string;
  language: string;
  tool: VisionTool;
}

export const LIFE_AREAS: { name: string; image: string }[] = [
  { name: 'Career & Education', image: '/media/vision/career.jpg' },
  { name: 'Health & Vitality', image: '/media/vision/health.jpg' },
  { name: 'Financial Freedom', image: '/media/vision/finance.jpg' },
  { name: 'Relationships & Love', image: '/media/vision/relationships.jpg' },
  { name: 'Travel & Experiences', image: '/media/vision/travel.jpg' },
  { name: 'Hobbies & Craft', image: '/media/vision/hobbies.jpg' },
  { name: 'Habits & Rituals', image: '/media/vision/habits.jpg' },
  { name: 'Wisdom & Reading', image: '/media/vision/learning.jpg' },
];

export const TRACK_OPTIONS: Record<
  TrackBy,
  { option: string; label: string; hint: string; prompt: string }
> = {
  steps: {
    option: 'Steps I tick off',
    label: 'First steps',
    hint: 'Pick dates, book tickets',
    prompt: 'track by milestones',
  },
  number: {
    option: 'A number that grows',
    label: 'From where to where',
    hint: '0 to 12 books',
    prompt: 'track by a number',
  },
  week: {
    option: 'Days per week',
    label: 'How many days',
    hint: '4 days a week',
    prompt: 'track by days per week',
  },
};

export const LOOKS: {
  id: VisionLook;
  name: string;
  colors: [string, string, string, string];
  description: string;
}[] = [
  {
    id: 'botanical',
    name: 'Botanical',
    colors: ['#F9F6F0', '#1C3528', '#A65E3C', '#B08D4F'],
    description:
      'warm ivory background, deep forest green accent, soft leaf shadows, gold for achievements',
  },
  {
    id: 'daydream',
    name: 'Daydream',
    colors: ['#FAF4F6', '#6E5184', '#C6788C', '#D39BA8'],
    description: 'soft blush background, twilight lavender accent, rose highlights',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    colors: ['#0D131E', '#D4AF6A', '#8CA6C7', '#F3EDE2'],
    description:
      'deep navy background, champagne gold accent, pale blue highlights, ivory text',
  },
];

export const MINUTES = ['10 minutes', '25 minutes', '45 minutes', '75 minutes or more'];
export const EFFECTS = [
  'Golden stardust',
  'Snowflakes',
  'Cherry blossom petals',
  'Autumn leaves',
  'Bubbles',
  'None',
];
export const TONES = [
  'Calm and kind',
  'Funny, like a friend teasing me',
  'Direct, like a coach',
];
export const TOOLS: { id: VisionTool; label: string }[] = [
  { id: 'chat', label: 'AI chat: Claude, ChatGPT, Gemini' },
  { id: 'builder', label: 'App builder: Lovable, Bolt, v0' },
  { id: 'code', label: 'Coding tool: Claude Code, Cursor' },
];

export const EXAMPLE_GOALS: { title: string; area: number; track: TrackBy }[] = [
  { title: 'Goa trip, out of the group chat', area: 4, track: 'steps' },
  { title: 'Read 12 books', area: 7, track: 'number' },
  { title: 'Gym 4 days a week', area: 1, track: 'week' },
];

let goalCount = 0;
export function emptyGoal(): VisionGoal {
  goalCount += 1;
  return {
    id: `goal-${Date.now().toString(36)}-${goalCount}`,
    title: '',
    area: '',
    track: 'steps',
    detail: '',
    by: '',
  };
}

export function emptyAnswers(): VisionAnswers {
  return {
    name: '',
    word: '',
    feelings: '',
    goals: [emptyGoal(), emptyGoal(), emptyGoal()],
    build: '',
    quit: '',
    dates: '',
    minutes: MINUTES[1],
    look: 'botanical',
    effect: EFFECTS[0],
    tone: TONES[0],
    language: '',
    tool: 'chat',
  };
}

const OPEN = '\u0001';
const CLOSE = '\u0002';

/** Splits marked text into plain and highlighted parts, for display. */
export function promptParts(marked: string): { text: string; filled: boolean }[] {
  return marked
    .split(/(\u0001[^\u0002]*\u0002)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith(OPEN)
        ? { text: part.slice(1, -1), filled: true }
        : { text: part, filled: false }
    );
}

export function plainPrompt(marked: string): string {
  return marked.split(OPEN).join('').split(CLOSE).join('');
}

const BUILD_ORDER =
  'Welcome, Home, Vision Board and Goal page; then Today, Calendar and Bingo; then Journal, Insights, Yearbook and Settings.';

const BUILD_NOTES: Record<VisionTool, string> = {
  chat: `- Make it one complete index.html file with all the CSS and JavaScript inside, so I can download it and open it with a double-click.
- If it is too long for one reply, build it in this order, stop only where the app still runs, and tell me to say "continue": first ${BUILD_ORDER}`,
  builder: `- Use React, TypeScript and Tailwind. No backend, database service or login.
- Build it in this order so it works at every stage: ${BUILD_ORDER}`,
  code: `- Use Vite, React, TypeScript and Tailwind in a new folder. No backend or login. Install what you need, run it, and test it yourself in a browser before you tell me it is done.
- Build it in this order: ${BUILD_ORDER}`,
};

export function buildVisionPrompt(a: VisionAnswers): string {
  const clean = (v: string) => v.replace(/[\u0001\u0002]/g, '').trim();
  const mark = (v: string) => `${OPEN}${v}${CLOSE}`;
  const answer = (v: string) => (clean(v) ? mark(clean(v)) : '(ask me)');

  const goals = a.goals.filter((g) => clean(g.title));
  const goalLines = goals.length
    ? goals
        .map((g, i) => {
          const detail = clean(g.detail);
          return `  ${i + 1}. ${mark(clean(g.title))} | ${g.area || 'pick the best life area'} | ${
            TRACK_OPTIONS[g.track].prompt
          }${detail ? `: ${mark(detail)}` : ''} | finish by ${
            clean(g.by) ? mark(clean(g.by)) : '31 December 2027'
          }`;
        })
        .join('\n')
    : '  (ask me)';

  const look = LOOKS.find((l) => l.id === a.look) ?? LOOKS[0];
  const language = clean(a.language) || 'English';
  const funny = a.tone.startsWith('Funny');
  const toneExtra = !funny
    ? ''
    : /hinglish/i.test(language)
      ? ' Example: "Gym jaana, sirf fees bharna nahi."'
      : ' Tease my excuses, never me.';

  return `Build me a personal vision board for 2027 that also tracks my progress. I want a real, working web app that I will open every day, not a mockup or a picture. Read all of this first, then build it.

ABOUT ME
- Name: ${answer(a.name)}
- My word for the year: ${answer(a.word)}
- How I want 2027 to feel: ${answer(a.feelings)}
- My goals:
${goalLines}
- Habits to build, with days per week: ${answer(a.build)}
- Habits to break: ${answer(a.quit)}
- Dates I already know: ${answer(a.dates)}
- Time I can give it each day: ${a.minutes}
- Starting look: ${look.name}
- Floating effect: ${a.effect}
- How the app talks to me: ${a.tone}, in ${language}.${toneExtra}
Where I wrote "(ask me)", do not guess. Leave it empty and let the welcome questions ask me.

HOW TO BUILD IT
${BUILD_NOTES[a.tool]}
- Save everything in my browser (IndexedDB, with localStorage as the fallback), so it is all still there after I refresh. No account and no API keys. Nothing I type should be sent anywhere.
- It must work well on a phone and on a laptop.

THE SCREENS
1. Welcome, on the first visit only. One short question at a time: name, up to five feelings, word of the year, which life areas matter, goals for only those areas (offer suggestions and "write my own"), habits to build or break, dates coming up, look, and daily minutes. Fill in my answers from above so I only confirm or change them. Finish with a preview and a "Reveal my 2027 vision board" button.
2. Home. A greeting with my name that follows the time of day ("Good morning, ..."), today's date and days left in 2027. Four figures: overall progress, habit consistency this week, active goals and current streak. Then "What matters today" (one to three tasks I can add, edit and tick), today's habits, an energy slider from 1 to 10, my goals, and a preview of my board.
3. Vision Board. A photo card for every goal: big picture, life area, title, percentage and a thin progress bar. Filter by life area. Finished goals get a gold border and a "Done" mark. Tapping a card opens the goal.
4. Goal page. What success looks like, where I am starting, and the deadline. I can split the goal into milestones with their own dates and tick them off, log progress with a number or a note, and see the history. I can change the photo and move it inside its frame. I can edit, archive, delete (ask first), or complete the goal and save a note and photo as a memory.
5. Today. Tasks for any day with a priority (gentle, focus, essential) and an optional goal link, plus habits with their weekly target and streak.
6. Calendar. Month and week views with events, trips, deadlines, celebrations, milestone dates, tasks and completed habits.
7. Goal Bingo. A 4 by 4 card of small experiences I can rewrite. Tapping a square flips it to a picture. A full row is a bingo.
8. Journal. Title, text, mood, tags and a photo. I can mark an entry as a yearbook memory.
9. Insights. Progress by life area, habit consistency, milestones reached and goals achieved.
10. Yearbook. It fills up through the year with finished goals, their notes and photos, and my favourite memories.
11. Settings. Change look, effect and its strength, name, word and daily minutes. Export a backup file, restore it, and reset everything (ask first).

LIFE AREAS
${LIFE_AREAS.map((l) => l.name).join(', ')}. Let me add my own.

PROGRESS MUST BE HONEST
- Number goals: (current - start) / (target - start).
- Milestone goals: milestones done / total milestones.
- Days-per-week goals: days done in the last 7 / weekly target.
- Overall progress is the average of all my goals, finished ones included, archived ones not. Every goal starts at 0%. Never show an invented number.

CELEBRATE WITH ME
- A small sparkle when I tick a milestone or reveal a bingo square.
- A bigger one when I finish everything for the day.
- A full celebration when I complete a goal: gold glow, sparkles and the goal's name on screen. Then invite me to save a memory.

THE LOOK
- Calm and editorial, like a beautiful printed journal. Headings in Cormorant Garamond, everything else in Plus Jakarta Sans.
- Three looks I can switch without losing anything:
${LOOKS.map((l) => `  ${l.name}: ${l.description} (${l.colors.join(', ')})`).join('\n')}
- A soft full-page background, slightly see-through paper cards, thin borders and lots of space.
- The floating effect drifts slowly behind the content, never makes text harder to read, and stops if my device asks for less motion.
- Avoid neon gradients, emoji used as icons, and the usual admin-dashboard look.

PICTURES
- Use any photos I attach. If you can create images, make one for each life area that suits the look. If you cannot, draw a simple illustrated cover for each area in the look's colours.
- Never use image links you have not checked. Broken pictures ruin a vision board.
- Every goal needs a "Change photo" button that takes a picture from my device and shrinks it before saving.

CHECK THESE BEFORE YOU SAY IT IS DONE
- After a refresh, everything I added is still there.
- Ticking a milestone changes the percentage on the goal, the board, Home and Insights.
- Completing a goal celebrates, turns it gold and adds it to the Yearbook.
- A backup can be exported and then restored.
- Nothing scrolls sideways on a phone 375 pixels wide, and no button does nothing.
Fix anything that fails. Then tell me in a few short lines how to open the app on my phone and my laptop, and list anything you could not finish or check.`;
}
