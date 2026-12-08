import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FDA_LINE } from '@/lib/store/items';
import { DetectiveNotebook } from '@/components/label-detective/DetectiveNotebook';
import LabelDetectivePage from '@/app/label-detective/page';
import {
  CASES,
  CHECKLIST,
  SOURCE,
  THORNE_CODE,
  THORNE_URL,
  checklistPlainText,
  type Question,
} from '../content';
import {
  choiceAt,
  continueLabel,
  initialState,
  questionAt,
  rankFor,
  reduce,
  totalQuestions,
  type GameState,
} from '../game';

const view = (state: GameState) =>
  renderToStaticMarkup(createElement(DetectiveNotebook, { state, onAction: () => {} }));

function play(pick: (question: Question) => string): GameState {
  let state = reduce(initialState(), { type: 'open' });
  let guard = 0;
  while (state.stage !== 'closed') {
    if (++guard > 80) throw new Error(`stuck in ${state.stage}`);
    if (state.stage === 'question') {
      const question = questionAt(state);
      if (!question) throw new Error('missing question');
      state = reduce(state, { type: 'choose', choiceId: pick(question) });
    } else if (state.stage === 'note') {
      state = reduce(state, { type: 'continue' });
    } else {
      throw new Error(`unexpected stage ${state.stage}`);
    }
  }
  return state;
}

const matchId = (question: Question) => {
  const hit = question.choices.find((choice) => choice.match);
  if (!hit) throw new Error(`no match on ${question.id}`);
  return hit.id;
};

describe('label detective', () => {
  it('gives every question one sourced fact and exactly one match', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(5);
    expect(CASES.map((file) => file.id)).toEqual(['magnesium', 'creatine', 'd3', 'zinc', 'theanine', 'iron']);
    const claim = /\b(cures?|treats?|diagnos\w*|diseases?|prevent)\b/i;
    for (const file of CASES) {
      expect(file.questions.length).toBeGreaterThanOrEqual(2);
      expect(file.questions.length).toBeLessThanOrEqual(3);
      for (const question of file.questions) {
        expect(question.choices.filter((choice) => choice.match)).toHaveLength(1);
        expect(question.fact).not.toMatch(claim);
        expect(question.choices.every((choice) => choice.lead.length > 0)).toBe(true);
      }
    }
    expect(CASES.find((file) => file.id === 'd3')?.warning?.body).toMatch(/Coumadin/);
    expect(CASES.find((file) => file.id === 'iron')?.warning?.body).toMatch(/children under six/);
    expect(CASES.find((file) => file.id === 'theanine')?.testing).toMatch(/not stated/i);
    expect(CHECKLIST).toHaveLength(3);
  });

  it('plays a full file: every tap files a note, right or wrong, then closes', () => {
    const opened = reduce(initialState(), { type: 'open' });
    expect(opened.stage).toBe('question');
    expect(questionAt(opened)?.prompt).toMatch(/magnesium/i);

    const missed = reduce(opened, { type: 'choose', choiceId: 'oxide' });
    expect(missed.stage).toBe('note');
    expect(missed.matched).toBe(0);
    expect(missed.answered).toBe(1);
    expect(choiceAt(missed)?.match).toBe(false);
    const missHtml = view(missed);
    expect(missHtml).toContain('Look again');
    expect(missHtml).toContain(SOURCE);
    expect(missHtml).toContain('same thing');
    expect(missHtml).toContain('Magnesium (as Magnesium Bisglycinate)');
    expect(missHtml).toContain('Citric acid, monk fruit concentrate');

    const matched = reduce(opened, { type: 'choose', choiceId: 'bis' });
    expect(view(matched)).toContain('Match');
    expect(continueLabel(matched)).toBe('Next line');

    const wrong = play((question) => question.choices[0].id);
    const right = play(matchId);
    expect(wrong.answered).toBe(totalQuestions());
    expect(right.answered).toBe(totalQuestions());
    expect(right.matched).toBe(right.answered);
    expect(right.casesFiled).toBe(CASES.length);
    expect(wrong.casesFiled).toBe(CASES.length);
    expect(rankFor(0).name).toBe('Trainee');
    expect(rankFor(1).name).toBe('Label reader');
    expect(rankFor(CASES.length).name).toBe('Case closer');

    const closed = view(right);
    expect(closed).toContain('Case closed');
    expect(closed).toContain('Read the form');
    expect(closed).toContain('Read the amount per serving');
    expect(closed).toContain('Read the warning and the testing line');
    expect(closed).toContain('Coumadin');
    expect(closed).toContain('children under six');
    expect(closed).toContain('Save as image');
    expect(closed).toContain('Copy checklist');

    const offer = view(reduce(right, { type: 'offer' }));
    expect(offer).toContain(THORNE_URL);
    expect(offer).toContain(THORNE_CODE);
    expect(offer).toContain('Ad / affiliate link');
    expect(offer).toContain(FDA_LINE);
    expect(offer).toContain('rel="sponsored noopener noreferrer"');
    expect(offer).not.toContain('type="email"');
    expect(offer).not.toMatch(/countdown|coupon|spin the/i);
  });

  it('lets someone leave early, skip ahead, and reopen without losing the sound setting', () => {
    let state = reduce(initialState(), { type: 'open' });
    state = reduce(state, { type: 'choose', choiceId: 'bis' });
    state = reduce(state, { type: 'close-early' });
    expect(state.stage).toBe('closed');
    expect(state.answered).toBe(1);
    expect(state.casesFiled).toBe(0);
    expect(view(state)).toContain('matched 1 of 1');

    const cover = initialState();
    const skipped = reduce(cover, { type: 'been-here' });
    expect(skipped.stage).toBe('closed');
    expect(skipped.answered).toBe(0);
    expect(view(skipped)).toContain('what the cases practice');
    expect(view(skipped)).not.toContain('type="email"');

    const quiet = reduce(skipped, { type: 'sound' });
    expect(quiet.sound).toBe(true);
    const again = reduce(quiet, { type: 'replay' });
    expect(again.stage).toBe('cover');
    expect(again.sound).toBe(true);
    expect(again.answered).toBe(0);
    expect(reduce(cover, { type: 'choose', choiceId: 'bis' })).toBe(cover);
  });

  it('renders the public page as a case file, with the iron and vitamin K warnings on their labels', () => {
    const page = renderToStaticMarkup(createElement(LabelDetectivePage));
    expect(page).toContain('Label Detective');
    expect(page).toContain('Open the case');
    expect(page).toContain('Sound off');
    expect(page).not.toContain('type="email"');

    const iron = CASES.findIndex((file) => file.id === 'iron');
    const ironHtml = view({ ...initialState(), stage: 'question', caseIndex: iron });
    expect(ironHtml).toContain('children under six');
    expect(ironHtml).toContain('25 mg');
    expect(ironHtml).toContain('Ferrochel');
    expect(ironHtml).not.toContain('Other ingredients');

    const d3 = CASES.findIndex((file) => file.id === 'd3');
    expect(view({ ...initialState(), stage: 'question', caseIndex: d3 })).toContain('Coumadin');

    const text = checklistPlainText();
    expect(text).toContain('1. Read the form');
    expect(text).toContain('Source: Thorne product pages.');
    expect(text).not.toContain(THORNE_URL);
  });
});
