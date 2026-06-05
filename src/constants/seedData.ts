import { Quiz, ReadingMaterial } from '../models/types';

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

const rawMaterials: Omit<ReadingMaterial, 'wordCount'>[] = [
  {
    id: 'mat-1',
    title: 'The Little Seed',
    level: 'beginner',
    category: 'Nature',
    text: 'A tiny seed fell on the ground. The rain came down and the sun came up. Soon a small green plant began to grow. It grew tall and strong every day.',
  },
  {
    id: 'mat-2',
    title: 'My Friend the Dog',
    level: 'beginner',
    category: 'Animals',
    text: 'I have a friend who is a dog. His name is Max. Max likes to run and play. He wags his tail when he is happy. We play together every afternoon.',
  },
  {
    id: 'mat-3',
    title: 'The Curious Astronaut',
    level: 'intermediate',
    category: 'Science',
    text: 'The astronaut floated gently inside the space station. Outside the window, the blue planet glowed against the darkness. She recorded her observations carefully, knowing that every detail could help scientists back on Earth understand our universe a little better.',
  },
  {
    id: 'mat-4',
    title: 'A Walk Through the Forest',
    level: 'intermediate',
    category: 'Nature',
    text: 'The narrow path wound between the towering trees. Birds called from the branches above while sunlight filtered through the leaves. With every step, the air felt cooler and the forest seemed to whisper secrets only patient listeners could hear.',
  },
  {
    id: 'mat-5',
    title: 'The Power of Persistence',
    level: 'advanced',
    category: 'Inspiration',
    text: 'Success is rarely the product of a single brilliant moment. More often, it emerges from the quiet accumulation of effort, the willingness to continue when results are not yet visible, and the discipline to refine one\u2019s approach after every setback. Persistence transforms ordinary ability into extraordinary achievement.',
  },
];

export const SEED_MATERIALS: ReadingMaterial[] = rawMaterials.map((m) => ({
  ...m,
  wordCount: countWords(m.text),
}));

export const SEED_QUIZZES: Quiz[] = [
  {
    id: 'quiz-1',
    materialId: 'mat-1',
    questions: [
      {
        id: 'q1',
        prompt: 'What fell on the ground?',
        options: ['A leaf', 'A tiny seed', 'A rock', 'A bird'],
        answerIndex: 1,
      },
      {
        id: 'q2',
        prompt: 'What helped the plant grow?',
        options: ['Rain and sun', 'Snow', 'Wind only', 'Nothing'],
        answerIndex: 0,
      },
    ],
  },
  {
    id: 'quiz-2',
    materialId: 'mat-2',
    questions: [
      {
        id: 'q1',
        prompt: 'What is the dog\u2019s name?',
        options: ['Rex', 'Buddy', 'Max', 'Spot'],
        answerIndex: 2,
      },
      {
        id: 'q2',
        prompt: 'What does Max do when he is happy?',
        options: ['Barks loudly', 'Wags his tail', 'Hides', 'Sleeps'],
        answerIndex: 1,
      },
    ],
  },
  {
    id: 'quiz-3',
    materialId: 'mat-3',
    questions: [
      {
        id: 'q1',
        prompt: 'Where was the astronaut?',
        options: ['On a boat', 'In a space station', 'In a cave', 'On a plane'],
        answerIndex: 1,
      },
      {
        id: 'q2',
        prompt: 'Why did she record observations?',
        options: [
          'For fun',
          'To help scientists on Earth',
          'She was bored',
          'To pass time',
        ],
        answerIndex: 1,
      },
    ],
  },
  {
    id: 'quiz-4',
    materialId: 'mat-4',
    questions: [
      {
        id: 'q1',
        prompt: 'What wound between the trees?',
        options: ['A river', 'A narrow path', 'A road', 'A fence'],
        answerIndex: 1,
      },
    ],
  },
  {
    id: 'quiz-5',
    materialId: 'mat-5',
    questions: [
      {
        id: 'q1',
        prompt: 'According to the text, success usually comes from?',
        options: [
          'A single brilliant moment',
          'Luck alone',
          'Quiet accumulation of effort',
          'Avoiding setbacks',
        ],
        answerIndex: 2,
      },
    ],
  },
];
