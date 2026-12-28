import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Play,
  Search,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../context/ContentContext';
import type { DropCategory } from '../types/content';

const TABS: Array<'All' | DropCategory> = [
  'All',
  'Prompt',
  'Workflow',
  'Template',
  'Links',
];

export const HomePage: React.FC = () => {
  const { videos, drops, openVideo, setKeywordOpen } = useContent();
  const railRef = useRef<HTMLDivElement>(null);

  const [videoGrid, setVideoGrid] = useState(false);
  const [railIndex, setRailIndex] = useState(1);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'All' | DropCategory>('All');
  const [heroOffset, setHeroOffset] = useState(0);

  // Floating cinema still preview when hovering rows in the drops index
  const [hoverPreview, setHoverPreview] = useState<{
    url: string;
    alt: string;
    x: number;
    y: number;
  } | null>(null);

  const shortFilms = useMemo(
    () => videos.filter((v) => v.kind === 'video'),
    [videos]
  );
  const experiments = useMemo(
    () => videos.filter((v) => v.kind === 'experiment'),
    [videos]
  );
  const featuredFilm = useMemo(
    () => shortFilms.find((v) => v.featured) ?? shortFilms[0] ?? null,
    [shortFilms]
  );
  const featuredDrop = useMemo(
    () =>
      featuredFilm?.dropSlug
        ? drops.find((d) => d.slug === featuredFilm.dropSlug)
        : undefined,
    [featuredFilm, drops]
  );

  const publishedDrops = useMemo(
    () => drops.filter((d) => d.status === 'published'),
    [drops]
  );

  const filteredDrops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedDrops.filter((d) => {
      if (tab !== 'All' && d.category !== tab) return false;
      if (!q) return true;
      return (
        d.keyword.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      );
    });
  }, [publishedDrops, query, tab]);

  // Smooth hero scroll parallax
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight * 1.1);
        setHeroOffset(y);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Scroll-triggered editorial reveal
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // Live rail index counter while scrolling
  const onRailScroll = () => {
    const el = railRef.current;
    if (!el || shortFilms.length === 0) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 10) {
      setRailIndex(1);
      return;
    }
    const ratio = el.scrollLeft / maxScroll;
    const idx = Math.round(ratio * (shortFilms.length - 1)) + 1;
    setRailIndex(Math.min(shortFilms.length, Math.max(1, idx)));
  };

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * Math.min(el.clientWidth * 0.72, 420),
      behavior: 'smooth',
    });
  };

  const heroFade = Math.max(0.25, 1 - heroOffset / 680);

  return (
    <div>
      {/* ------------------------------------------------------------------ */}
      {/* Character Editorial Hero                                           */}
      {/* ------------------------------------------------------------------ */}
      <section className="hero">
        <div
          className="hero-left"
          style={{
            transform: `translate3d(0, ${-heroOffset * 0.05}px, 0)`,
            opacity: heroFade,
          }}
        >
          <div className="hero-kicker">
            <span className="rec-dot" aria-hidden="true" />
            <span>{SITE_CONFIG.handle} · AI Films & Archive</span>
          </div>
          <h1 className="hero-title">
            Quietly
            <br />
            Obsessed
          </h1>
          <p className="hero-subline">{SITE_CONFIG.tagline}</p>

          <div className="hero-bottom">
            <div className="hero-actions">
              <a href="#videos" className="btn-solid">
                Watch videos
                <ArrowDown size={15} />
              </a>
              <a href="#drops" className="btn-outline">
                Browse links
              </a>
            </div>

            <button
              type="button"
              className="hero-code-btn"
              onClick={() => setKeywordOpen(true)}
            >
              <span>Commented a word? Find it</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>

        <div className="hero-character-wrap">
          <div className="hero-character-stack">
            <img
              src={SITE_CONFIG.heroImage}
              alt="Janmesh Joshi — Quietly Obsessed"
              className="hero-character"
            />
            <div className="hero-character-caption">
              <span className="hero-char-name">Janmesh Joshi</span>
              <span className="hero-char-role">AI Engineer</span>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Now Screening Bar                                                  */}
      {/* ------------------------------------------------------------------ */}
      {featuredFilm && (
        <div className="now-screening">
          <div className="now-screening-left">
            <img
              src={featuredFilm.posterUrl}
              alt={featuredFilm.title}
              className="now-thumb"
            />
            <div>
              <div
                className="mono"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 10.5,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--muted)',
                  marginBottom: 4,
                }}
              >
                <span className="rec-dot" aria-hidden="true" />
                <span>Now Screening · {featuredFilm.duration}</span>
              </div>
              <div style={{ fontSize: 17, letterSpacing: '-0.02em' }}>
                {featuredFilm.title}{' '}
                <span style={{ color: 'var(--muted)', fontSize: 14.5 }}>
                  — {featuredFilm.subtitle}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 18 }}>
            {featuredDrop && (
              <Link
                to={`/d/${featuredDrop.slug}`}
                className="btn-text mono"
                style={{ fontSize: 11.5, letterSpacing: '0.08em' }}
              >
                KEYWORD: {featuredDrop.keyword}
                <ArrowUpRight size={13} />
              </Link>
            )}
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={() => openVideo(featuredFilm)}
            >
              <Play size={12} fill="currentColor" />
              Screen film
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Quiet Director Statement                                           */}
      {/* ------------------------------------------------------------------ */}
      <section className="statement-band reveal">
        <div className="statement-grid">
          <img
            src="/media/pose-thinking.png"
            alt="Quietly Obsessed thinking"
            className="statement-pose"
          />
          <div>
            <span className="section-index">About the archive</span>
            <p className="statement-text">
              A quiet index of <strong>AI short films</strong>, lighting studies,
              and visual experiments. Every time a clip goes up with a comment
              keyword, the exact prompt, notes, and links live here — stripped of
              noise.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 01 / AI Videos & Short Films                                       */}
      {/* ------------------------------------------------------------------ */}
      <section className="band reveal" id="videos">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="section-index">01 / AI Videos</span>
              <h2 className="section-title">Screening room</h2>
            </div>

            <div className="section-controls">
              {!videoGrid && (
                <span className="archive-count-live">
                  {String(railIndex).padStart(2, '0')} —{' '}
                  {String(shortFilms.length).padStart(2, '0')}
                </span>
              )}
              <button
                type="button"
                className="btn-text"
                onClick={() => setVideoGrid((g) => !g)}
              >
                {videoGrid ? 'Show strip' : `See all ${shortFilms.length}`}
              </button>
              {!videoGrid && (
                <>
                  <button
                    type="button"
                    className="circle-arrow"
                    onClick={() => scrollRail(-1)}
                    aria-label="Scroll videos left"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="circle-arrow"
                    onClick={() => scrollRail(1)}
                    aria-label="Scroll videos right"
                  >
                    <ArrowRight size={16} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div
          ref={railRef}
          onScroll={onRailScroll}
          className={videoGrid ? 'video-grid' : 'video-rail'}
        >
          {shortFilms.map((film) => {
            const linked = film.dropSlug
              ? drops.find((d) => d.slug === film.dropSlug)
              : undefined;
            return (
              <button
                key={film.id}
                type="button"
                className="video-item"
                onClick={() => openVideo(film)}
              >
                <div className="film-frame">
                  {film.videoUrl ? (
                    <video
                      src={film.videoUrl}
                      poster={film.posterUrl}
                      muted
                      loop
                      playsInline
                      autoPlay
                      preload="metadata"
                    />
                  ) : (
                    <img src={film.posterUrl} alt={film.title} loading="eager" />
                  )}
                  <div className="film-frame-overlay">
                    <div className="film-top-meta">
                      <span>{film.duration}</span>
                      <span>{film.year}</span>
                    </div>
                    <div className="film-play-row">
                      <span className="film-play-chip" aria-hidden="true">
                        <Play size={16} fill="currentColor" style={{ marginLeft: 2 }} />
                      </span>
                      <span className="film-watch-label">
                        Watch <ArrowUpRight size={13} />
                      </span>
                    </div>
                  </div>
                </div>

                <div className="video-caption">
                  <span className="video-title">{film.title}</span>
                  <div className="video-meta-row">
                    <span>{film.subtitle}</span>
                    {linked && (
                      <span className="video-drop-hint">{linked.keyword}</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 02 / Selected Work & Experiments (16:10 Full-Bleed Pairs)          */}
      {/* ------------------------------------------------------------------ */}
      <section className="band band-border reveal" id="work">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="section-index">02 / Selected Work</span>
              <h2 className="section-title">Visual experiments</h2>
            </div>
            <span className="archive-count-live">
              {String(experiments.length).padStart(2, '0')} STUDIES
            </span>
          </div>

          <div className="work-grid">
            {experiments.map((item) => (
              <button
                key={item.id}
                type="button"
                className="work-item"
                onClick={() => openVideo(item)}
              >
                <div className="film-frame is-wide">
                  {item.videoUrl ? (
                    <video
                      src={item.videoUrl}
                      poster={item.posterUrl}
                      muted
                      loop
                      playsInline
                      autoPlay
                      preload="metadata"
                    />
                  ) : (
                    <img src={item.posterUrl} alt={item.title} />
                  )}
                  <div className="film-frame-overlay">
                    <div className="film-top-meta">
                      <span>{item.duration}</span>
                      <span>{item.year}</span>
                    </div>
                    <div className="film-play-row">
                      <span className="film-play-chip" aria-hidden="true">
                        <Play size={16} fill="currentColor" style={{ marginLeft: 2 }} />
                      </span>
                      <span className="film-watch-label">
                        Screen <ArrowUpRight size={13} />
                      </span>
                    </div>
                  </div>
                </div>

                <div className="work-info">
                  <div>
                    <h3 className="work-title">{item.title}</h3>
                    <p className="work-sub">{item.subtitle}</p>
                  </div>
                  <span className="work-tools">{item.tools}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 03 / Comment Drops Archive (Swiss Hairline Index + Hover Preview)  */}
      {/* ------------------------------------------------------------------ */}
      <section className="band band-border reveal" id="drops">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="section-index">03 / Shared Links</span>
              <h2 className="section-title">Prompts & links</h2>
            </div>
            <span className="archive-count-live">
              {String(filteredDrops.length).padStart(2, '0')} /{' '}
              {String(publishedDrops.length).padStart(2, '0')}
            </span>
          </div>

          <div className="archive-toolbar">
            <div className="plain-tabs" role="tablist" aria-label="Filter links">
              {TABS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  className={`plain-tab ${tab === t ? 'is-active' : ''}`}
                  onClick={() => setTab(t)}
                >
                  {t === 'All' || t === 'Links' ? t : `${t}s`}
                </button>
              ))}
            </div>

            <div className="underline-search">
              <Search size={14} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              <input
                type="search"
                placeholder="Search a word or title..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search links by keyword or title"
              />
            </div>
          </div>

          <div
            className="drop-table"
            onMouseLeave={() => setHoverPreview(null)}
          >
            {filteredDrops.length === 0 ? (
              <div style={{ paddingBlock: 56, color: 'var(--muted)' }}>
                No link found for “{query}”.{' '}
                <button
                  type="button"
                  className="btn-text"
                  onClick={() => {
                    setQuery('');
                    setTab('All');
                  }}
                >
                  Reset filter
                </button>
              </div>
            ) : (
              filteredDrops.map((drop) => (
                <Link
                  key={drop.id}
                  to={`/d/${drop.slug}`}
                  className="drop-tr"
                  onMouseEnter={(e) => {
                    if (drop.coverUrl) {
                      setHoverPreview({
                        url: drop.coverUrl,
                        alt: drop.title,
                        x: e.clientX,
                        y: e.clientY,
                      });
                    }
                  }}
                  onMouseMove={(e) => {
                    if (drop.coverUrl) {
                      setHoverPreview({
                        url: drop.coverUrl,
                        alt: drop.title,
                        x: e.clientX,
                        y: e.clientY,
                      });
                    }
                  }}
                >
                  <span className="drop-tr-code">{drop.keyword}</span>
                  <div>
                    <h3 className="drop-tr-title">{drop.title}</h3>
                    <p className="drop-tr-summary">{drop.summary}</p>
                  </div>
                  <span className="drop-tr-cat">{drop.category}</span>
                  <ArrowUpRight size={19} className="drop-tr-arrow" />
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Floating desktop preview thumbnail for Drops index */}
      {hoverPreview && (
        <div
          className="drop-hover-preview"
          aria-hidden="true"
          style={{
            left: 0,
            top: 0,
            transform: `translate3d(${Math.min(
              window.innerWidth - 250,
              hoverPreview.x + 28
            )}px, ${Math.max(
              84,
              Math.min(window.innerHeight - 310, hoverPreview.y - 130)
            )}px, 0)`,
          }}
        >
          <img src={hoverPreview.url} alt="" />
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Closing Contact Band                                               */}
      {/* ------------------------------------------------------------------ */}
      <footer className="footer reveal" id="contact">
        <div className="footer-grid">
          <div>
            <span className="section-index">Next collaboration</span>
            <h2 className="footer-headline">Got something to make?</h2>
            <div className="footer-cta-row">
              <a
                href={SITE_CONFIG.instagramDmUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-solid"
              >
                Message me
                <ArrowUpRight size={15} />
              </a>
              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-outline"
              >
                Follow {SITE_CONFIG.handle}
              </a>
            </div>
          </div>
          <img
            src="/media/pose-chill.png"
            alt="Quietly Obsessed relaxed"
            className="footer-pose"
          />
        </div>

        <div className="footer-meta">
          <span className="mono" style={{ fontSize: 11.5, letterSpacing: '0.06em' }}>
            {String(videos.length).padStart(2, '0')} FILMS ·{' '}
            {String(publishedDrops.length).padStart(2, '0')} LINKS ·{' '}
            {new Date().getFullYear()}
          </span>
          <div className="footer-links">
            <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noreferrer"
            >
              Instagram
            </a>
            <Link to="/manage" style={{ color: 'var(--muted-dim)' }}>
              Manage
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
