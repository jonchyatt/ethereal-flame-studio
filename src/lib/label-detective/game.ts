import { CASES, type Choice, type Question } from './content';

export type Stage = 'cover' | 'question' | 'note' | 'closed' | 'offer';

export interface GameState {
  stage: Stage;
  caseIndex: number;
  questionIndex: number;
  /** Cases filed by answering the last line and continuing. */
  casesFiled: number;
  matched: number;
  answered: number;
  choiceId: string | null;
  sound: boolean;
}

export type GameAction =
  | { type: 'open' }
  | { type: 'been-here' }
  | { type: 'choose'; choiceId: string }
  | { type: 'continue' }
  | { type: 'close-early' }
  | { type: 'offer' }
  | { type: 'checklist' }
  | { type: 'replay' }
  | { type: 'sound' };

const RANKS: readonly { at: number; name: string; line: string }[] = [
  { at: 0, name: 'Trainee', line: 'The file is open.' },
  { at: 1, name: 'Label reader', line: 'You read the panel, not the front of the bottle.' },
  { at: 2, name: 'Form spotter', line: 'You look for the word in parentheses.' },
  { at: 3, name: 'Dose clerk', line: 'Serving size first. Then the number beside it.' },
  { at: 4, name: 'Warning reader', line: 'The small print is part of the label.' },
  { at: 5, name: 'Batch inspector', line: 'You check what the testing line actually says.' },
  { at: 6, name: 'Case closer', line: 'The checklist is yours.' },
];

export function initialState(): GameState {
  return {
    stage: 'cover',
    caseIndex: 0,
    questionIndex: 0,
    casesFiled: 0,
    matched: 0,
    answered: 0,
    choiceId: null,
    sound: false,
  };
}

export function rankFor(casesFiled: number): { name: string; line: string } {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (casesFiled >= rank.at) current = rank;
  }
  return { name: current.name, line: current.line };
}

export function questionAt(state: Pick<GameState, 'caseIndex' | 'questionIndex'>): Question | null {
  return CASES[state.caseIndex]?.questions[state.questionIndex] ?? null;
}

export function choiceAt(state: Pick<GameState, 'caseIndex' | 'questionIndex' | 'choiceId'>): Choice | null {
  if (!state.choiceId) return null;
  return questionAt(state)?.choices.find((choice) => choice.id === state.choiceId) ?? null;
}

export function totalQuestions(): number {
  return CASES.reduce((count, file) => count + file.questions.length, 0);
}

export function continueLabel(state: Pick<GameState, 'caseIndex' | 'questionIndex'>): string {
  const file = CASES[state.caseIndex];
  if (!file) return 'Close the file';
  const lastQuestion = state.questionIndex >= file.questions.length - 1;
  if (!lastQuestion) return 'Next line';
  if (state.caseIndex >= CASES.length - 1) return 'Close the file';
  return 'File this case';
}

export function reduce(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'open':
      if (state.stage !== 'cover') return state;
      return { ...state, stage: 'question', caseIndex: 0, questionIndex: 0, choiceId: null };
    case 'been-here':
      if (state.stage !== 'cover') return state;
      return { ...state, stage: 'closed' };
    case 'choose': {
      if (state.stage !== 'question') return state;
      const question = questionAt(state);
      const choice = question?.choices.find((item) => item.id === action.choiceId);
      if (!question || !choice) return state;
      return {
        ...state,
        stage: 'note',
        choiceId: choice.id,
        answered: state.answered + 1,
        matched: state.matched + (choice.match ? 1 : 0),
      };
    }
    case 'continue': {
      if (state.stage !== 'note') return state;
      const file = CASES[state.caseIndex];
      if (!file) return state;
      const lastQuestion = state.questionIndex >= file.questions.length - 1;
      if (!lastQuestion) {
        return { ...state, stage: 'question', questionIndex: state.questionIndex + 1, choiceId: null };
      }
      const casesFiled = state.casesFiled + 1;
      if (state.caseIndex >= CASES.length - 1) {
        return { ...state, stage: 'closed', casesFiled, choiceId: null };
      }
      return {
        ...state,
        stage: 'question',
        caseIndex: state.caseIndex + 1,
        questionIndex: 0,
        casesFiled,
        choiceId: null,
      };
    }
    case 'close-early':
      if (state.stage !== 'question' && state.stage !== 'note') return state;
      return { ...state, stage: 'closed', choiceId: null };
    case 'offer':
      if (state.stage !== 'closed') return state;
      return { ...state, stage: 'offer' };
    case 'checklist':
      if (state.stage !== 'offer') return state;
      return { ...state, stage: 'closed' };
    case 'replay':
      if (state.stage !== 'closed' && state.stage !== 'offer') return state;
      return { ...initialState(), sound: state.sound };
    case 'sound':
      return { ...state, sound: !state.sound };
    default:
      return state;
  }
}
