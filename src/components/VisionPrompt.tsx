import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Plus, RotateCcw, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import {
  buildVisionPrompt,
  EFFECTS,
  emptyAnswers,
  emptyGoal,
  EXAMPLE_GOALS,
  LIFE_AREAS,
  LOOKS,
  MINUTES,
  plainPrompt,
  promptParts,
  TONES,
  TOOLS,
  TRACK_OPTIONS,
} from '../data/visionPrompt';
import type { TrackBy, VisionAnswers, VisionGoal, VisionTool } from '../data/visionPrompt';
import { copyToClipboard } from '../utils/clipboard';

const DRAFT_KEY = 'qo-vision-prompt';
const MAX_GOALS = 12;

/** What the visitor typed stays in their own browser, so a refresh loses nothing. */
function loadDraft(): VisionAnswers {
  const base = emptyAnswers();
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<VisionAnswers>;
    const goals = Array.isArray(saved.goals)
      ? saved.goals.map((g) => ({
          ...emptyGoal(),
          ...g,
          track: g.track in TRACK_OPTIONS ? g.track : ('steps' as TrackBy),
        }))
      : [];
    return { ...base, ...saved, goals: goals.length ? goals : base.goals };
  } catch {
    return base;
  }
}

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

const Field: React.FC<{
  id: string;
  label: string;
  wide?: boolean;
  children: React.ReactNode;
}> = ({ id, label, wide, children }) => (
  <div className={`var-input-wrap ${wide ? 'vp-wide' : ''}`}>
    <label htmlFor={id}>{label}</label>
    {children}
  </div>
);

const Preview: React.FC<{ answers: VisionAnswers }> = ({ answers }) => {
  const mine = answers.goals.filter((g) => g.title.trim());
  const look = LOOKS.find((l) => l.id === answers.look) ?? LOOKS[0];
  const cards = mine.length
    ? mine.slice(0, 6).map((g, i) => {
        const found = LIFE_AREAS.findIndex((l) => l.name === g.area);
        return {
          key: g.id,
          title: g.title,
          track: g.track,
          area: LIFE_AREAS[found >= 0 ? found : [4, 7, 1, 2, 6, 0][i % 6]],
        };
      })
    : EXAMPLE_GOALS.map((g) => ({
        key: g.title,
        title: g.title,
        track: g.track,
        area: LIFE_AREAS[g.area],
      }));

  return (
    <figure className="vp-preview-wrap">
      <div
        className={`vp-preview is-${answers.look}`}
        style={
          {
            '--vp-bg': look.colors[0],
            '--vp-accent': look.colors[1],
          } as React.CSSProperties
        }
      >
        <p className="vp-hello">
          {greeting()}, <span>{answers.name.trim() || 'you'}</span>
        </p>
        {answers.word.trim() && <p className="vp-word">2027 / {answers.word.trim()}</p>}
        <div className="vp-cards">
          {cards.map((c) => (
            <div key={c.key} className="vp-card">
              <img src={c.area.image} alt="" loading="lazy" />
              <strong>{c.title}</strong>
              <small>{c.track === 'week' ? '0 days this week' : '0%'}</small>
              <i aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
      <figcaption className="blk-note">
        {!mine.length
          ? 'Example goals. They disappear when you add yours, and they are not in your prompt.'
          : mine.length > 6
            ? `Showing 6 of your ${mine.length} goals. All of them are in the prompt.`
            : 'A small preview. Your board uses your own photos.'}
      </figcaption>
    </figure>
  );
};

export const VisionPrompt: React.FC<{ label: string }> = ({ label }) => {
  const { showToast } = useContent();
  const [answers, setAnswers] = useState<VisionAnswers>(loadDraft);
  const [copied, setCopied] = useState(false);
  const [sureReset, setSureReset] = useState(false);

  useEffect(() => {
    if (!sureReset) return;
    const t = window.setTimeout(() => setSureReset(false), 3000);
    return () => window.clearTimeout(t);
  }, [sureReset]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(answers));
    } catch {
      // ignore: the form still works without saving
    }
  }, [answers]);

  const marked = useMemo(() => buildVisionPrompt(answers), [answers]);
  const parts = useMemo(() => promptParts(marked), [marked]);

  const set = <K extends keyof VisionAnswers>(key: K, value: VisionAnswers[K]) =>
    setAnswers((prev) => ({ ...prev, [key]: value }));
  const setGoal = (id: string, patch: Partial<VisionGoal>) =>
    setAnswers((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  const removeGoal = (id: string) =>
    setAnswers((prev) => {
      const goals = prev.goals.filter((g) => g.id !== id);
      return { ...prev, goals: goals.length ? goals : [emptyGoal()] };
    });

  const text = (key: 'name' | 'word' | 'feelings' | 'build' | 'quit' | 'dates', hint: string) => ({
    id: `vp-${key}`,
    placeholder: hint,
    value: answers[key],
    autoComplete: 'off',
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(key, e.target.value),
  });

  const onCopy = async () => {
    if (await copyToClipboard(plainPrompt(marked))) {
      setCopied(true);
      showToast('Prompt copied');
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      showToast('Select the text and copy it');
    }
  };

  const onReset = () => {
    if (sureReset) setAnswers(emptyAnswers());
    setSureReset(!sureReset);
  };

  const copyButton = (
    <button
      type="button"
      className={`btn-solid btn-sm ${copied ? 'btn-copied' : ''}`}
      onClick={onCopy}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? 'Copied' : 'Copy prompt'}
    </button>
  );

  return (
    <section className="vp">
      <div className="blk-head">
        <div className="blk-label">
          <span className="blk-tag">Prompt</span>
          <h3 className="blk-title">{label}</h3>
        </div>
      </div>

      <Preview answers={answers} />

      <h4 className="vp-group">You</h4>
      <div className="var-fields">
        <Field id="vp-name" label="First name">
          <input {...text('name', 'What the app calls you')} />
        </Field>
        <Field id="vp-word" label="Word for your year">
          <input {...text('word', 'Courage')} />
        </Field>
        <Field id="vp-feelings" label="How 2027 should feel">
          <input {...text('feelings', 'Calm, brave, unrushed')} />
        </Field>
      </div>

      <h4 className="vp-group">Goals</h4>
      <div>
        {answers.goals.map((g, i) => {
          const track = TRACK_OPTIONS[g.track];
          return (
            <div key={g.id} className="step-row vp-goal">
              <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
              <div className="var-fields">
                <Field id={`${g.id}-t`} label="What you want" wide>
                  <input
                    id={`${g.id}-t`}
                    placeholder={EXAMPLE_GOALS[i % EXAMPLE_GOALS.length].title}
                    value={g.title}
                    autoComplete="off"
                    onChange={(e) => setGoal(g.id, { title: e.target.value })}
                  />
                </Field>
                <Field id={`${g.id}-a`} label="Life area">
                  <select
                    id={`${g.id}-a`}
                    value={g.area}
                    onChange={(e) => setGoal(g.id, { area: e.target.value })}
                  >
                    <option value="">Let the AI choose</option>
                    {LIFE_AREAS.map((l) => (
                      <option key={l.name}>{l.name}</option>
                    ))}
                  </select>
                </Field>
                <Field id={`${g.id}-h`} label="How to track it">
                  <select
                    id={`${g.id}-h`}
                    value={g.track}
                    onChange={(e) => setGoal(g.id, { track: e.target.value as TrackBy })}
                  >
                    {Object.entries(TRACK_OPTIONS).map(([key, o]) => (
                      <option key={key} value={key}>
                        {o.option}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id={`${g.id}-d`} label={track.label}>
                  <input
                    id={`${g.id}-d`}
                    placeholder={track.hint}
                    value={g.detail}
                    autoComplete="off"
                    onChange={(e) => setGoal(g.id, { detail: e.target.value })}
                  />
                </Field>
                <Field id={`${g.id}-b`} label="Finish by">
                  <input
                    id={`${g.id}-b`}
                    placeholder="June 2027"
                    value={g.by}
                    autoComplete="off"
                    onChange={(e) => setGoal(g.id, { by: e.target.value })}
                  />
                </Field>
              </div>
              <button
                type="button"
                className="vp-remove"
                aria-label={`Remove goal ${i + 1}`}
                onClick={() => removeGoal(g.id)}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
      {answers.goals.length < MAX_GOALS && (
        <button
          type="button"
          className="btn-outline btn-sm vp-add"
          onClick={() => set('goals', [...answers.goals, emptyGoal()])}
        >
          <Plus size={14} />
          Add a goal
        </button>
      )}

      <h4 className="vp-group">Habits and dates</h4>
      <div className="var-fields vp-two">
        <Field id="vp-build" label="Habits to build, days per week">
          <input {...text('build', 'Drink water 7, morning walk 5')} />
        </Field>
        <Field id="vp-quit" label="Habits to break">
          <input {...text('quit', 'Late-night scrolling')} />
        </Field>
        <Field id="vp-dates" label="Dates you already know">
          <input {...text('dates', 'Mum’s birthday 12 March')} />
        </Field>
        <Field id="vp-minutes" label="Time you can give it each day">
          <select
            id="vp-minutes"
            value={answers.minutes}
            onChange={(e) => set('minutes', e.target.value)}
          >
            {MINUTES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
      </div>

      <h4 className="vp-group">Style</h4>
      <div className="vp-looks" role="group" aria-label="Look">
        {LOOKS.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`vp-look ${answers.look === l.id ? 'is-active' : ''}`}
            aria-pressed={answers.look === l.id}
            onClick={() => set('look', l.id)}
          >
            <span aria-hidden="true">
              {l.colors.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </span>
            {l.name}
          </button>
        ))}
      </div>
      <div className="var-fields vp-two">
        <Field id="vp-effect" label="Floating effect">
          <select
            id="vp-effect"
            value={answers.effect}
            onChange={(e) => set('effect', e.target.value)}
          >
            {EFFECTS.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
        <Field id="vp-tone" label="How it talks to you">
          <select id="vp-tone" value={answers.tone} onChange={(e) => set('tone', e.target.value)}>
            {TONES.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
        <Field id="vp-language" label="Language">
          <input
            id="vp-language"
            list="vp-languages"
            placeholder="English"
            value={answers.language}
            autoComplete="off"
            onChange={(e) => set('language', e.target.value)}
          />
          <datalist id="vp-languages">
            <option value="English" />
            <option value="Hinglish" />
            <option value="Hindi" />
          </datalist>
        </Field>
        <Field id="vp-tool" label="Where you will paste it">
          <select
            id="vp-tool"
            value={answers.tool}
            onChange={(e) => set('tool', e.target.value as VisionTool)}
          >
            {TOOLS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="blk-head vp-out-head">
        <div className="blk-label">
          <span className="blk-tag">Result</span>
          <h3 className="blk-title">Your prompt, ready to paste</h3>
        </div>
        {copyButton}
      </div>
      <pre className="raw-pre vp-out" tabIndex={0} aria-label="Your finished prompt">
        {parts.map((p, i) =>
          p.filled ? (
            <span key={i} className="var-highlight">
              {p.text}
            </span>
          ) : (
            p.text
          )
        )}
      </pre>

      <div className="vp-after">
        <a href="https://claude.ai/new" target="_blank" rel="noreferrer" className="btn-text">
          Open Claude
          <ArrowUpRight size={14} />
        </a>
        <a href="https://chatgpt.com/" target="_blank" rel="noreferrer" className="btn-text">
          Open ChatGPT
          <ArrowUpRight size={14} />
        </a>
        <button type="button" className="btn-text" onClick={onReset}>
          <RotateCcw size={13} />
          {sureReset ? 'Tap again to clear everything' : 'Reset fields'}
        </button>
      </div>
      <p className="blk-note">
        Attach two or three of your own photos when you paste it. Anything you leave blank, the
        app will ask you later. What you type here stays in your browser.
      </p>
    </section>
  );
};
