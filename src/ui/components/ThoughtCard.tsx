import { useId } from 'react';
import type { Thought } from '../../model/types';
import { useIsDesktop } from '../useMediaQuery';
import { IntensityControl } from './IntensityControl';

export interface ThoughtCardProps {
  index: number;
  missingText: boolean;
  missingBelief: boolean;
  thought: Thought;
  onChange(thought: Thought): void;
  onRemove(): void;
}

export function ThoughtCard({
  index, thought, missingText, missingBelief, onChange, onRemove,
}: ThoughtCardProps) {
  const isDesktop = useIsDesktop();
  const titleId = useId();
  const responseId = useId();
  const set = (fields: Partial<Thought>) => onChange({ ...thought, ...fields });
  const hasResponse = !!thought.response.trim();
  const textErrorId = useId();

  function setResponse(response: string) {
    // A backup may contain stale scores without an answer. Do not revive them on edit.
    if (!hasResponse || !response.trim()) {
      set({ response, responseBelief: null, beliefAfter: null });
    } else {
      set({ response });
    }
  }

  const text = (
    <textarea
      className="editor-textarea"
      aria-label="Автоматическая мысль"
      aria-invalid={missingText}
      aria-describedby={missingText ? textErrorId : undefined}
      rows={2}
      value={thought.text}
      onChange={(e) => set({ text: e.target.value })}
    />
  );
  const belief = (
    <IntensityControl
      label="Убедительность мысли"
      error={missingBelief ? 'Укажите убедительность мысли от 0 до 100%.' : undefined}
      value={thought.belief}
      min={0}
      unit="%"
      onChange={(value) => set({ belief: value })}
    />
  );
  const response = (
    <div className="thought-response">
      <label htmlFor={responseId} className="thought-label">
        Рациональный ответ
      </label>
      <textarea
        id={responseId}
        className="editor-textarea"
        rows={3}
        value={thought.response}
        onChange={(e) => setResponse(e.target.value)}
      />
    </div>
  );
  const reRating = (
    <>
      <IntensityControl
        label="Убедительность ответа"
        disabled={!hasResponse}
        value={hasResponse ? thought.responseBelief : null}
        min={0}
        unit="%"
        onChange={(value) => set({ responseBelief: value })}
      />
      <IntensityControl
        label="Мысль убедительна сейчас"
        disabled={!hasResponse}
        value={hasResponse ? thought.beliefAfter : null}
        min={0}
        unit="%"
        onChange={(value) => set({ beliefAfter: value })}
      />
    </>
  );

  // DOM order follows the visual order of each layout, so Tab moves as the eye does.
  return (
    <div className="thought">
      <article className="thought-card" aria-labelledby={titleId}>
        <div className="thought-head">
          <h3 id={titleId} className="thought-title">
            Мысль {index + 1}
            {missingText && <span className="required-mark" aria-hidden="true"> *</span>}
          </h3>
          <button
            type="button"
            className="icon-button"
            aria-label="Удалить мысль"
            onClick={onRemove}
          >
            ×
          </button>
        </div>
        {missingText && (
          <p className="field-error" id={textErrorId}>Добавьте текст мысли или уберите карточку.</p>
        )}
        {isDesktop ? (
          <>
            <div className="thought-columns">
              {text}
              {response}
            </div>
            {belief}
            {reRating}
          </>
        ) : (
          <>
            {text}
            {belief}
            <hr className="thought-divider" />
            {response}
            {reRating}
          </>
        )}
      </article>
    </div>
  );
}
