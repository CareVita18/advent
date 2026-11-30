// Ein Renderer pro Block-Typ: (block, ctx) => HTMLElement
import { text } from './text.js';
import { breathing } from './breathing.js';
import { steps } from './steps.js';
import { mission } from './mission.js';
import { reveal } from './reveal.js';
import { cards } from './cards.js';
import { quiz } from './quiz.js';
import { riddles } from './riddles.js';
import { letter } from './letter.js';

export const renderers = { text, breathing, steps, mission, reveal, cards, quiz, riddles, letter };
