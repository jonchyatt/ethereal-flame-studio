import { FDA_LINE } from '@/lib/store/items';
import {
  AFFILIATE_DISCLOSURE,
  CASES,
  CHECKLIST,
  SOURCE,
  THORNE_CODE,
  THORNE_URL,
  type CaseFile,
} from '@/lib/label-detective/content';
import {
  choiceAt,
  continueLabel,
  questionAt,
  rankFor,
  type GameAction,
  type GameState,
} from '@/lib/label-detective/game';

export function DetectiveNotebook({
  state,
  onAction,
  copyStatus = '',
  onCopy,
  onSave,
}: {
  state: GameState;
  onAction: (action: GameAction) => void;
  copyStatus?: string;
  onCopy?: () => void;
  onSave?: () => void;
}) {
  const rank = rankFor(state.casesFiled);
  const kicker =
    state.stage === 'question' || state.stage === 'note'
      ? `Case ${state.caseIndex + 1} of ${CASES.length}`
      : 'Case file';

  return (
    <div className="ld-book" data-stage={state.stage} data-testid="ld-book">
      <div className="ld-top">
        <p className="ld-kicker">{kicker}</p>
        <button
          type="button"
          className="ld-sound"
          aria-pressed={state.sound}
          aria-label={state.sound ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on'}
          data-testid="ld-sound"
          onClick={() => onAction({ type: 'sound' })}
        >
          {state.sound ? 'Sound on' : 'Sound off'}
        </button>
      </div>

      {(state.stage === 'question' || state.stage === 'note') && (
        <>
          <ol className="ld-dots" aria-hidden="true">
            {CASES.map((file, index) => (
              <li
                key={file.id}
                data-state={index < state.casesFiled ? 'filed' : index === state.caseIndex ? 'now' : 'ahead'}
              />
            ))}
          </ol>
          <p className="ld-rank">
            Rank · {rank.name}
          </p>
        </>
      )}

      {state.stage === 'cover' && <Cover onAction={onAction} />}
      {(state.stage === 'question' || state.stage === 'note') && (
        <CaseSpread state={state} onAction={onAction} />
      )}
      {state.stage === 'closed' && (
        <Closed state={state} rank={rank} copyStatus={copyStatus} onAction={onAction} onCopy={onCopy} onSave={onSave} />
      )}
      {state.stage === 'offer' && <Offer onAction={onAction} />}
    </div>
  );
}

function Cover({ onAction }: { onAction: (action: GameAction) => void }) {
  return (
    <div className="ld-cover">
      <p className="ld-clip" aria-hidden="true" />
      <p className="ld-file-no">File no. 00</p>
      <h1 data-ld-focus="true" tabIndex={-1}>
        Label Detective
      </h1>
      <p className="ld-lead">
        Ever bought a supplement and could not tell what was actually in it? Open a label. Tap what you see.
        Every tap leaves a note, whether you match the line or not.
      </p>
      <div className="ld-actions">
        <button type="button" className="ld-next" data-sc-primary data-testid="ld-open" onClick={() => onAction({ type: 'open' })}>
          Open the case
        </button>
        <button type="button" className="ld-choice" data-testid="ld-been-here" onClick={() => onAction({ type: 'been-here' })}>
          {"I've been here before"}
        </button>
      </div>
      <p className="ld-quiet-copy">Six labels. No account. No email. Nothing is timed.</p>
    </div>
  );
}

function CaseSpread({ state, onAction }: { state: GameState; onAction: (action: GameAction) => void }) {
  const file = CASES[state.caseIndex];
  const question = questionAt(state);
  if (!file || !question) return null;
  const choice = state.stage === 'note' ? choiceAt(state) : null;

  return (
    <article className="ld-case" aria-label={`Case ${file.fileNo}, ${file.title}`}>
      <p className="ld-file-no">File no. {file.fileNo}</p>
      <h1>{file.title}</h1>
      <p className="ld-deck">{file.deck}</p>
      <LabelPanel file={file} />
      {state.stage === 'question' && (
        <div className="ld-ask" role="group" aria-labelledby="ld-q">
          <h2 id="ld-q" data-ld-focus="true" tabIndex={-1}>
            {question.prompt}
          </h2>
          <div className="ld-actions">
            {question.choices.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ld-choice"
                data-testid="ld-choice"
                onClick={() => onAction({ type: 'choose', choiceId: item.id })}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {state.stage === 'note' && choice && (
        <div
          className="ld-note"
          data-result={choice.match ? 'match' : 'miss'}
          role="status"
        >
          <h2 data-ld-focus="true" tabIndex={-1}>
            {choice.match ? 'Match' : 'Look again'}
          </h2>
          <p className="ld-ink">{choice.lead}</p>
          <p className="ld-fact">{question.fact}</p>
          <p className="ld-source">{SOURCE}</p>
          {continueLabel(state) !== 'Next line' && (
            <p className="ld-stamp" aria-hidden="true">
              <span>Filed</span>
            </p>
          )}
          <button
            type="button"
            className="ld-next"
            data-sc-primary
            data-testid="ld-continue"
            onClick={() => onAction({ type: 'continue' })}
          >
            {continueLabel(state)}
          </button>
        </div>
      )}
      <button type="button" className="ld-quiet" onClick={() => onAction({ type: 'close-early' })}>
        Close the file
      </button>
    </article>
  );
}

function LabelPanel({ file }: { file: CaseFile }) {
  return (
    <div className="ld-facts" role="region" aria-label={`Supplement facts for ${file.title}`}>
      <p className="ld-facts-title">Supplement Facts</p>
      <p className="ld-row">
        <span>Serving size</span>
        <span>{file.servingSize}</span>
      </p>
      <p className="ld-row ld-row-rule">
        <span>Servings per container</span>
        <span>{file.servings}</span>
      </p>
      {file.rows.map((row) => (
        <p className="ld-row ld-nutrient" key={row.name}>
          <span>{row.name}</span>
          <span>{row.amount}</span>
        </p>
      ))}
      {file.other && (
        <p className="ld-row">
          <span>Other ingredients</span>
          <span>{file.other}</span>
        </p>
      )}
      <p className="ld-fine">
        <strong>Directions. </strong>
        {file.directions}
      </p>
      {file.notes.map((note) => (
        <p className="ld-fine" key={note}>
          {note}
        </p>
      ))}
      <p className="ld-fine">
        <strong>Testing. </strong>
        {file.testing}
      </p>
      {file.warning && (
        <div className="ld-warn">
          <p>
            <strong>{file.warning.title}</strong>
          </p>
          <p>{file.warning.body}</p>
        </div>
      )}
    </div>
  );
}

function Closed({
  state,
  rank,
  copyStatus,
  onAction,
  onCopy,
  onSave,
}: {
  state: GameState;
  rank: { name: string; line: string };
  copyStatus: string;
  onAction: (action: GameAction) => void;
  onCopy?: () => void;
  onSave?: () => void;
}) {
  const summary =
    state.answered > 0
      ? `You filed ${state.casesFiled} of ${CASES.length} cases and matched ${state.matched} of ${state.answered} lines. A miss still files the note.`
      : 'The three lines below are what the cases practice.';

  return (
    <div className="ld-closed" data-testid="ld-checklist">
      <p className="ld-stamp ld-stamp-lg" aria-hidden="true">
        <span>Case closed</span>
      </p>
      <h1 data-ld-focus="true" tabIndex={-1}>
        Case closed
      </h1>
      {state.answered > 0 && (
        <p className="ld-rank">
          Rank · {rank.name}. {rank.line}
        </p>
      )}
      <p>{summary}</p>
      <ol className="ld-checks">
        {CHECKLIST.map((point, index) => (
          <li key={point.title}>
            <h2>
              {index + 1}. {point.title}
            </h2>
            <p>{point.body}</p>
          </li>
        ))}
      </ol>
      <p className="ld-source">Source: Thorne product pages.</p>
      <div className="ld-actions ld-split">
        <button type="button" className="ld-choice" data-testid="ld-save" onClick={() => onSave?.()}>
          Save as image
        </button>
        <button type="button" className="ld-choice" data-testid="ld-copy" onClick={() => onCopy?.()}>
          Copy checklist
        </button>
      </div>
      <p className="ld-status" role="status">
        {copyStatus}
      </p>
      <button type="button" className="ld-next" data-sc-primary data-testid="ld-to-offer" onClick={() => onAction({ type: 'offer' })}>
        See the products we use
      </button>
      <button type="button" className="ld-quiet" onClick={() => onAction({ type: 'replay' })}>
        Reopen the file
      </button>
    </div>
  );
}

function Offer({ onAction }: { onAction: (action: GameAction) => void }) {
  return (
    <div className="ld-offer" data-testid="ld-offer">
      <h1 data-ld-focus="true" tabIndex={-1}>
        Want labels that pass the test?
      </h1>
      <p className="ld-lead">These are the ones we use.</p>
      <p>
        The labels in the file are Thorne’s: magnesium bisglycinate, creatine, vitamin D + K2, zinc picolinate,
        L-theanine, and iron bisglycinate.
      </p>
      <aside className="ld-ad" aria-label="Affiliate disclosure">
        <p>
          <strong>{AFFILIATE_DISCLOSURE}</strong> The link carries code {THORNE_CODE}.
        </p>
      </aside>
      <p className="ld-fda">{FDA_LINE}</p>
      <a
        className="ld-next"
        data-sc-primary
        data-testid="ld-thorne"
        href={THORNE_URL}
        target="_blank"
        rel="sponsored noopener noreferrer"
      >
        Look at Thorne
        <span className="ld-ext">opens in a new tab</span>
      </a>
      <p className="ld-code">Code {THORNE_CODE}</p>
      <button type="button" className="ld-quiet" onClick={() => onAction({ type: 'checklist' })}>
        Back to the checklist
      </button>
    </div>
  );
}
