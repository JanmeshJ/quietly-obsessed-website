import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Link2,
  MessageSquare,
} from 'lucide-react';
import { DropBlocks } from '../components/DropBlocks';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../context/ContentContext';
import { buildDropUrl, copyToClipboard } from '../utils/clipboard';

export const DropPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { drops, showToast } = useContent();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedDm, setCopiedDm] = useState(false);

  const drop = useMemo(
    () => drops.find((d) => d.slug === slug),
    [drops, slug]
  );

  const more = useMemo(
    () =>
      drops
        .filter((d) => d.slug !== slug && d.status === 'published')
        .slice(0, 4),
    [drops, slug]
  );

  const publishedList = useMemo(
    () => drops.filter((d) => d.status === 'published'),
    [drops]
  );
  const currentPos = drop
    ? publishedList.findIndex((d) => d.id === drop.id)
    : -1;
  const prevDrop = currentPos > 0 ? publishedList[currentPos - 1] : null;
  const nextDrop =
    currentPos >= 0 && currentPos < publishedList.length - 1
      ? publishedList[currentPos + 1]
      : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (drop) {
      document.title = `${drop.keyword} — ${SITE_CONFIG.brandName}`;
    }
    return () => {
      document.title = SITE_CONFIG.brandName;
    };
  }, [drop]);

  if (!drop) {
    return (
      <div className="shell-narrow drop-page">
        <h1 className="drop-title">Link not found.</h1>
        <p className="drop-summary">
          That link does not exist yet or was moved.
        </p>
        <Link to="/" className="btn-solid">
          <ArrowLeft size={15} />
          Back to archive
        </Link>
      </div>
    );
  }

  const shareUrl = buildDropUrl(drop.slug);
  // A card that is only one button (an app link) shows that button up top.
  const onlyBlock = drop.blocks.length === 1 ? drop.blocks[0] : null;
  const appLink = onlyBlock?.type === 'cta' ? onlyBlock : null;

  const copyLink = async () => {
    if (await copyToClipboard(shareUrl)) {
      setCopiedLink(true);
      showToast('Link copied');
      window.setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const copyDm = async () => {
    const msg = SITE_CONFIG.dmTemplate
      .replace('{{keyword}}', drop.keyword)
      .replace('{{url}}', shareUrl);
    if (await copyToClipboard(msg)) {
      setCopiedDm(true);
      showToast('DM reply copied');
      window.setTimeout(() => setCopiedDm(false), 1800);
    }
  };

  return (
    <article className="shell-narrow drop-page">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 42,
        }}
      >
        <Link to="/#drops" className="btn-text">
          <ArrowLeft size={14} />
          All links
        </Link>
        <span className="mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>
          /d/{drop.slug}
        </span>
      </div>

      <header className={`drop-header ${appLink ? 'has-character' : ''}`}>
        <div className="drop-kicker">
          <strong>KEYWORD: {drop.keyword}</strong>
          <span>/</span>
          <span>{drop.category}</span>
          <span>/</span>
          <span>{drop.platform}</span>
          {drop.estimatedTime && (
            <>
              <span>/</span>
              <span>{drop.estimatedTime}</span>
            </>
          )}
        </div>

        <h1 className="drop-title">{drop.title}</h1>
        <p className="drop-summary">{drop.summary}</p>

        {appLink ? (
          <div className="drop-app">
            {appLink.secondaryText && (
              <p className="drop-app-note">{appLink.secondaryText}</p>
            )}
            <a href={appLink.url} className="btn-solid">
              {appLink.buttonText}
              <ArrowUpRight size={15} />
            </a>
            {/* Sits under the button so the raised finger points at it */}
            <img
              src="/media/pose-pointing.png"
              alt="Janmesh pointing at the button"
              className="drop-app-character"
            />
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              className={`btn-solid btn-sm ${copiedDm ? 'btn-copied' : ''}`}
              onClick={copyDm}
            >
              {copiedDm ? <Check size={14} /> : <MessageSquare size={14} />}
              {copiedDm ? 'DM copied' : 'Copy DM reply'}
            </button>
            <button
              type="button"
              className={`btn-outline btn-sm ${copiedLink ? 'btn-copied' : ''}`}
              onClick={copyLink}
            >
              {copiedLink ? <Check size={14} /> : <Link2 size={14} />}
              {copiedLink ? 'Copied' : 'Copy link'}
            </button>
          </div>
        )}
      </header>

      {(drop.videoUrl || drop.coverUrl) && (
        <div className="drop-media-preview">
          {drop.videoUrl ? (
            <video
              src={drop.videoUrl}
              poster={drop.coverUrl}
              controls
              playsInline
              loop
            />
          ) : (
            <img src={drop.coverUrl} alt={drop.title} />
          )}
        </div>
      )}

      {!appLink && <DropBlocks dropId={drop.id} blocks={drop.blocks} />}

      {(prevDrop || nextDrop) && (
        <nav className="drop-pager" aria-label="Adjacent links">
          <div>
            {prevDrop && (
              <Link to={`/d/${prevDrop.slug}`} className="drop-pager-link">
                <span className="spec-label">← Previous</span>
                <span style={{ fontSize: 18, letterSpacing: '-0.02em' }}>
                  {prevDrop.keyword} — {prevDrop.title}
                </span>
              </Link>
            )}
          </div>
          <div>
            {nextDrop && (
              <Link
                to={`/d/${nextDrop.slug}`}
                className="drop-pager-link is-next"
              >
                <span className="spec-label">Next →</span>
                <span style={{ fontSize: 18, letterSpacing: '-0.02em' }}>
                  {nextDrop.keyword} — {nextDrop.title}
                </span>
              </Link>
            )}
          </div>
        </nav>
      )}

      {more.length > 0 && (
        <section style={{ marginTop: 96, paddingTop: 32, borderTop: '1px solid var(--line-strong)' }}>
          <span className="section-index">More links</span>
          <div className="drop-table">
            {more.map((item) => (
              <Link
                key={item.id}
                to={`/d/${item.slug}`}
                className="drop-tr drop-tr-compact"
              >
                <span className="drop-tr-code">{item.keyword}</span>
                <span style={{ fontSize: 19, letterSpacing: '-0.02em' }}>
                  {item.title}
                </span>
                <ArrowUpRight size={17} className="drop-tr-arrow" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
