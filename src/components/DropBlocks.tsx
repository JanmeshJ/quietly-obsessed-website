import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  RotateCcw,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import type { DropBlock } from '../types/content';
import {
  copyToClipboard,
  extractVariables,
  interpolateVariables,
} from '../utils/clipboard';
import { loadChecklistState, saveChecklistState } from '../utils/storage';
import { VisionPrompt } from './VisionPrompt';

function renderPrompt(content: string, values: Record<string, string>) {
  const nodes: React.ReactNode[] = [];
  const regex = /\[([a-zA-Z0-9 _\-/]{1,32})\]/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = regex.exec(content)) !== null) {
    if (match.index > last) nodes.push(content.slice(last, match.index));
    const key = match[1].trim();
    const val = values[key]?.trim();
    nodes.push(
      <span key={`v-${i++}`} className="var-highlight">
        {val || match[0]}
      </span>
    );
    last = match.index + match[0].length;
  }
  if (last < content.length) nodes.push(content.slice(last));
  return nodes;
}

const PromptSection: React.FC<{
  block: Extract<DropBlock, { type: 'prompt' }>;
}> = ({ block }) => {
  const { showToast } = useContent();
  const vars = useMemo(() => extractVariables(block.content), [block.content]);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const finalText = useMemo(
    () => interpolateVariables(block.content, vals),
    [block.content, vals]
  );

  const onCopy = async () => {
    if (await copyToClipboard(finalText)) {
      setCopied(true);
      showToast('Prompt copied');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section>
      <div className="blk-head">
        <div className="blk-label">
          <span className="blk-tag">Prompt</span>
          <h3 className="blk-title">{block.label}</h3>
        </div>
        <button
          type="button"
          className={`btn-solid btn-sm ${copied ? 'btn-copied' : ''}`}
          onClick={onCopy}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy prompt'}
        </button>
      </div>

      {vars.length > 0 && (
        <div className="var-fields">
          {vars.map((v) => (
            <div key={v} className="var-input-wrap">
              <label htmlFor={`${block.id}-${v}`}>{v}</label>
              <input
                id={`${block.id}-${v}`}
                placeholder={`Enter ${v}...`}
                value={vals[v] ?? ''}
                onChange={(e) =>
                  setVals((prev) => ({ ...prev, [v]: e.target.value }))
                }
              />
            </div>
          ))}
        </div>
      )}

      <pre className="raw-pre">{renderPrompt(block.content, vals)}</pre>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginTop: 14,
        }}
      >
        {block.openInChatGPT ? (
          <a
            href={`https://chatgpt.com/?q=${encodeURIComponent(finalText)}`}
            target="_blank"
            rel="noreferrer"
            className="btn-text"
          >
            Open in ChatGPT
            <ArrowUpRight size={14} />
          </a>
        ) : (
          <span />
        )}
        {Object.values(vals).some((s) => s.trim()) && (
          <button
            type="button"
            className="btn-text"
            onClick={() => setVals({})}
          >
            <RotateCcw size={13} />
            Reset fields
          </button>
        )}
      </div>

      {block.note && <p className="blk-note">{block.note}</p>}
    </section>
  );
};

const ChecklistSection: React.FC<{
  dropId: string;
  block: Extract<DropBlock, { type: 'checklist' }>;
}> = ({ dropId, block }) => {
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    loadChecklistState(dropId)
  );
  const done = block.items.filter((i) => checked[i.id]).length;
  const pct = block.items.length ? Math.round((done / block.items.length) * 100) : 0;

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      saveChecklistState(dropId, next);
      return next;
    });
  };

  return (
    <section>
      <div className="blk-head">
        <div className="blk-label">
          <span className="blk-tag">Checklist</span>
          <h3 className="blk-title">{block.label}</h3>
        </div>
        <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
          {done} / {block.items.length}
        </span>
      </div>
      <div className="progress-line">
        <div className="progress-line-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="check-list">
        {block.items.map((item) => {
          const isDone = Boolean(checked[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              className={`check-item ${isDone ? 'is-done' : ''}`}
              onClick={() => toggle(item.id)}
            >
              <span className="check-indicator" aria-hidden="true">
                {isDone && <Check size={11} strokeWidth={3} />}
              </span>
              <span>
                <span className="check-text">{item.text}</span>
                {item.hint && <span className="check-hint">{item.hint}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

const SnippetSection: React.FC<{
  block: Extract<DropBlock, { type: 'snippet' }>;
}> = ({ block }) => {
  const { showToast } = useContent();
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    if (await copyToClipboard(block.content)) {
      setCopied(true);
      showToast('Copied');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section>
      <div className="blk-head">
        <div className="blk-label">
          <span className="blk-tag">{block.language || 'Text'}</span>
          <h3 className="blk-title">{block.label}</h3>
        </div>
        <button
          type="button"
          className={`btn-outline btn-sm ${copied ? 'btn-copied' : ''}`}
          onClick={onCopy}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="raw-pre">{block.content}</pre>
      {block.note && <p className="blk-note">{block.note}</p>}
    </section>
  );
};

export const DropBlocks: React.FC<{
  dropId: string;
  blocks: DropBlock[];
}> = ({ dropId, blocks }) => {
  const { showToast } = useContent();

  return (
    <div className="blocks">
      {blocks.map((block) => {
        if (block.type === 'prompt') {
          return <PromptSection key={block.id} block={block} />;
        }
        if (block.type === 'vision-prompt') {
          return <VisionPrompt key={block.id} label={block.label} />;
        }
        if (block.type === 'checklist') {
          return (
            <ChecklistSection key={block.id} dropId={dropId} block={block} />
          );
        }
        if (block.type === 'snippet') {
          return <SnippetSection key={block.id} block={block} />;
        }
        if (block.type === 'steps') {
          return (
            <section key={block.id}>
              <div className="blk-head">
                <div className="blk-label">
                  <span className="blk-tag">Steps</span>
                  <h3 className="blk-title">{block.label}</h3>
                </div>
              </div>
              <div className="step-list">
                {block.items.map((st, idx) => (
                  <div key={st.id} className="step-row">
                    <span className="step-num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h4>{st.title}</h4>
                      <p>{st.detail}</p>
                      {st.snippet && (
                        <button
                          type="button"
                          className="btn-text"
                          style={{ marginTop: 10 }}
                          onClick={async () => {
                            if (await copyToClipboard(st.snippet!)) {
                              showToast('Snippet copied');
                            }
                          }}
                        >
                          <Copy size={12} />
                          Copy snippet
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        }
        if (block.type === 'links') {
          return (
            <section key={block.id}>
              <div className="blk-head">
                <div className="blk-label">
                  <span className="blk-tag">Links</span>
                  <h3 className="blk-title">{block.label}</h3>
                </div>
              </div>
              <div>
                {block.items.map((lnk) => (
                  <a
                    key={lnk.id}
                    href={lnk.url}
                    target="_blank"
                    rel="noreferrer"
                    className="link-row"
                  >
                    <div>
                      <strong>
                        {lnk.title}
                        {lnk.badge ? (
                          <span
                            className="mono"
                            style={{
                              fontSize: 10.5,
                              color: 'var(--muted)',
                              marginLeft: 10,
                              textTransform: 'uppercase',
                            }}
                          >
                            {lnk.badge}
                          </span>
                        ) : null}
                      </strong>
                      {lnk.description && <small>{lnk.description}</small>}
                    </div>
                    <ArrowUpRight size={17} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                  </a>
                ))}
              </div>
            </section>
          );
        }
        if (block.type === 'callout') {
          return (
            <aside key={block.id} className="callout-strip">
              {block.label && (
                <span className="spec-label">{block.label}</span>
              )}
              <p>{block.text}</p>
            </aside>
          );
        }
        if (block.type === 'cta') {
          return (
            <section
              key={block.id}
              style={{
                paddingTop: 28,
                borderTop: '1px solid var(--line-strong)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
              }}
            >
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 400, letterSpacing: '-0.025em' }}>
                  {block.label}
                </h3>
                {block.secondaryText && (
                  <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
                    {block.secondaryText}
                  </p>
                )}
              </div>
              <a
                href={block.url}
                target="_blank"
                rel="noreferrer"
                className="btn-solid"
              >
                {block.buttonText}
                <ArrowUpRight size={15} />
              </a>
            </section>
          );
        }
        return null;
      })}
    </div>
  );
};
