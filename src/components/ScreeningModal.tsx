import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Link2,
  MessageSquare,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../context/ContentContext';
import { buildDropUrl, copyToClipboard } from '../utils/clipboard';

export const ScreeningModal: React.FC = () => {
  const { activeVideo, openVideo, videos, drops, showToast } = useContent();
  const [muted, setMuted] = useState(true);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedDm, setCopiedDm] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const currentIdx = activeVideo
    ? videos.findIndex((v) => v.id === activeVideo.id)
    : -1;

  const goRelative = (delta: -1 | 1) => {
    if (videos.length === 0 || currentIdx < 0) return;
    const nextIdx = (currentIdx + delta + videos.length) % videos.length;
    openVideo(videos[nextIdx]);
  };

  useEffect(() => {
    if (!activeVideo) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goRelative(1);
      else if (e.key === 'ArrowLeft') goRelative(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeVideo, currentIdx, videos.length]);

  if (!activeVideo) return null;

  const linkedDrop = activeVideo.dropSlug
    ? drops.find((d) => d.slug === activeVideo.dropSlug)
    : undefined;
  const firstPrompt = linkedDrop?.blocks.find((b) => b.type === 'prompt');

  const handleCopyPrompt = async () => {
    if (!firstPrompt || firstPrompt.type !== 'prompt') return;
    if (await copyToClipboard(firstPrompt.content)) {
      setCopiedPrompt(true);
      showToast('Prompt copied');
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    }
  };

  const handleCopyDm = async () => {
    if (!linkedDrop) return;
    const url = buildDropUrl(linkedDrop.slug);
    const msg = SITE_CONFIG.dmTemplate
      .replace('{{keyword}}', linkedDrop.keyword)
      .replace('{{url}}', url);
    if (await copyToClipboard(msg)) {
      setCopiedDm(true);
      showToast(`DM link copied for ${linkedDrop.keyword}`);
      window.setTimeout(() => setCopiedDm(false), 1800);
    }
  };

  const handleCopyLink = async () => {
    if (!linkedDrop) return;
    if (await copyToClipboard(buildDropUrl(linkedDrop.slug))) {
      setCopiedLink(true);
      showToast('Link copied');
      window.setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={activeVideo.title}
    >
      <div className="modal-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <span
            className="mono"
            style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.1em', whiteSpace: 'nowrap' }}
          >
            {String(currentIdx + 1).padStart(2, '0')} /{' '}
            {String(videos.length).padStart(2, '0')}
          </span>
          <span
            style={{
              fontSize: 14.5,
              fontWeight: 500,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {activeVideo.title}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="modal-nav-pair">
            <button
              type="button"
              className="circle-arrow"
              style={{ width: 34, height: 34 }}
              onClick={() => goRelative(-1)}
              aria-label="Previous film"
              title="Previous (←)"
            >
              <ArrowLeft size={14} />
            </button>
            <button
              type="button"
              className="circle-arrow"
              style={{ width: 34, height: 34 }}
              onClick={() => goRelative(1)}
              aria-label="Next film"
              title="Next (→)"
            >
              <ArrowRight size={14} />
            </button>
          </div>
          {activeVideo.videoUrl && (
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={() => setMuted((m) => !m)}
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span className="topnav-hide-sm">{muted ? 'Unmute' : 'Mute'}</span>
            </button>
          )}
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => openVideo(null)}
          >
            <X size={14} />
            Close
          </button>
        </div>
      </div>

      <div className="modal-body">
        <div className="modal-stage">
          <div
            className={`modal-media-box ${
              activeVideo.aspect === '9:16' ? 'is-vertical' : 'is-wide'
            }`}
          >
            {activeVideo.videoUrl ? (
              <video
                key={activeVideo.videoUrl}
                src={activeVideo.videoUrl}
                poster={activeVideo.posterUrl}
                controls
                autoPlay
                loop
                muted={muted}
                playsInline
              />
            ) : (
              <img
                key={activeVideo.posterUrl}
                src={activeVideo.posterUrl}
                alt={activeVideo.title}
                style={{
                  animation: 'cinema-drift 18s ease-in-out infinite alternate',
                }}
              />
            )}
          </div>
        </div>

        <aside className="modal-side">
          <div>
            <span className="spec-label">
              {activeVideo.kind === 'video' ? 'AI Short Film' : 'Experiment'} ·{' '}
              {activeVideo.year}
            </span>
            <h2 className="modal-title">{activeVideo.title}</h2>
            <p className="modal-desc">{activeVideo.description}</p>
          </div>

          <div className="spec-grid">
            <div>
              <span className="spec-label">Tools</span>
              <span className="spec-val">{activeVideo.tools}</span>
            </div>
            <div>
              <span className="spec-label">Format</span>
              <span className="spec-val mono">
                {activeVideo.aspect} · {activeVideo.duration}
              </span>
            </div>
          </div>

          {linkedDrop ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <span className="spec-label">From the comments</span>
                <p style={{ margin: '0 0 12px', fontSize: 15, color: 'var(--ink)' }}>
                  Keyword <strong className="mono">{linkedDrop.keyword}</strong> —{' '}
                  {linkedDrop.title}
                </p>

                {firstPrompt && firstPrompt.type === 'prompt' && (
                  <pre
                    className="raw-pre"
                    style={{
                      fontSize: 12,
                      padding: 16,
                      maxHeight: 200,
                      overflowY: 'auto',
                    }}
                  >
                    {firstPrompt.content}
                  </pre>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <Link
                  to={`/d/${linkedDrop.slug}`}
                  className="btn-solid btn-sm"
                  onClick={() => openVideo(null)}
                >
                  Open full link
                  <ArrowUpRight size={14} />
                </Link>
                {firstPrompt && (
                  <button
                    type="button"
                    className={`btn-outline btn-sm ${
                      copiedPrompt ? 'btn-copied' : ''
                    }`}
                    onClick={handleCopyPrompt}
                  >
                    {copiedPrompt ? <Check size={13} /> : <Copy size={13} />}
                    {copiedPrompt ? 'Copied' : 'Copy prompt'}
                  </button>
                )}
                <button
                  type="button"
                  className={`btn-outline btn-sm ${copiedDm ? 'btn-copied' : ''}`}
                  onClick={handleCopyDm}
                >
                  {copiedDm ? <Check size={13} /> : <MessageSquare size={13} />}
                  {copiedDm ? 'DM copied' : 'Copy DM'}
                </button>
                <button
                  type="button"
                  className={`btn-outline btn-sm ${copiedLink ? 'btn-copied' : ''}`}
                  onClick={handleCopyLink}
                  aria-label="Copy link"
                >
                  {copiedLink ? <Check size={13} /> : <Link2 size={13} />}
                </button>
              </div>
            </div>
          ) : (
            <p className="blk-note">
              Attach a video file or link a prompt page inside{' '}
              <strong>/manage</strong>.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
};
