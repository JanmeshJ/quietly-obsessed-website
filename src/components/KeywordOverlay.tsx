import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';

export const KeywordOverlay: React.FC = () => {
  const { keywordOpen, setKeywordOpen, drops } = useContent();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const published = useMemo(
    () => drops.filter((d) => d.status === 'published'),
    [drops]
  );

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return published;
    return published.filter(
      (d) =>
        d.keyword.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
  }, [published, query]);

  useEffect(() => {
    if (!keywordOpen) return;
    setQuery('');
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = '';
      window.clearTimeout(t);
    };
  }, [keywordOpen]);

  if (!keywordOpen) return null;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    const exact = published.find((d) => d.keyword.toLowerCase() === q);
    const target = exact || (matches.length === 1 ? matches[0] : null);
    if (target) {
      setKeywordOpen(false);
      navigate(`/d/${target.slug}`);
    }
  };

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Search shared links"
    >
      <div className="cmd-inner">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src="/media/pose-idea.png"
              alt=""
              style={{
                width: 44,
                height: 36,
                objectFit: 'cover',
              }}
            />
            <span
              className="mono"
              style={{
                fontSize: 11,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              Search what you commented
            </span>
          </div>
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => setKeywordOpen(false)}
          >
            <X size={14} />
            Close
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <input
            ref={inputRef}
            className="cmd-input"
            placeholder="OBSIDIAN"
            autoComplete="off"
            autoCapitalize="characters"
            enterKeyHint="go"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Type keyword"
          />
        </form>

        <div className="cmd-results">
          {matches.slice(0, 7).map((drop) => (
            <Link
              key={drop.id}
              to={`/d/${drop.slug}`}
              className="cmd-row"
              onClick={() => setKeywordOpen(false)}
            >
              <div className="cmd-row-main">
                <span className="cmd-row-code">{drop.keyword}</span>
                <span className="cmd-row-title">{drop.title}</span>
              </div>
              <ArrowUpRight
                size={17}
                style={{ color: 'var(--muted)', flexShrink: 0 }}
              />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
