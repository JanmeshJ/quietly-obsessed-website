import React, { createContext, useContext, useEffect, useState } from 'react';
import { STARTER_CONTENT } from '../data/content';
import type { Drop, PortfolioContent, VideoWork } from '../types/content';

const STORAGE_KEY = 'qo-portfolio-v2';

function loadContent(): PortfolioContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_CONTENT;
    const parsed = JSON.parse(raw) as PortfolioContent;
    if (Array.isArray(parsed.videos) && Array.isArray(parsed.drops)) {
      return parsed;
    }
    return STARTER_CONTENT;
  } catch {
    return STARTER_CONTENT;
  }
}

interface ContentContextValue {
  videos: VideoWork[];
  drops: Drop[];
  addVideo: (video: VideoWork) => void;
  updateVideo: (video: VideoWork) => void;
  deleteVideo: (id: string) => void;
  addDrop: (drop: Drop) => void;
  updateDrop: (drop: Drop) => void;
  deleteDrop: (id: string) => void;
  importContent: (content: PortfolioContent) => void;
  resetContent: () => void;
  showToast: (msg: string) => void;
  activeVideo: VideoWork | null;
  openVideo: (video: VideoWork | null) => void;
  keywordOpen: boolean;
  setKeywordOpen: (open: boolean) => void;
}

const ContentContext = createContext<ContentContextValue | null>(null);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [content, setContent] = useState<PortfolioContent>(() => loadContent());
  const [toast, setToast] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoWork | null>(null);
  const [keywordOpen, setKeywordOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    } catch {
      // ignore quota errors
    }
  }, [content]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Global "/" or Cmd+K opens the minimalist keyword finder overlay
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setKeywordOpen(true);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setKeywordOpen(true);
      } else if (e.key === 'Escape') {
        setKeywordOpen(false);
        setActiveVideo(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (msg: string) => setToast(msg);

  return (
    <ContentContext.Provider
      value={{
        videos: content.videos,
        drops: content.drops,
        addVideo: (video) =>
          setContent((prev) => ({ ...prev, videos: [video, ...prev.videos] })),
        updateVideo: (video) =>
          setContent((prev) => ({
            ...prev,
            videos: prev.videos.map((v) => (v.id === video.id ? video : v)),
          })),
        deleteVideo: (id) =>
          setContent((prev) => ({
            ...prev,
            videos: prev.videos.filter((v) => v.id !== id),
          })),
        addDrop: (drop) =>
          setContent((prev) => ({ ...prev, drops: [drop, ...prev.drops] })),
        updateDrop: (drop) =>
          setContent((prev) => ({
            ...prev,
            drops: prev.drops.map((d) => (d.id === drop.id ? drop : d)),
          })),
        deleteDrop: (id) =>
          setContent((prev) => ({
            ...prev,
            drops: prev.drops.filter((d) => d.id !== id),
          })),
        importContent: (next) => setContent(next),
        resetContent: () => {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {
            // ignore
          }
          setContent(STARTER_CONTENT);
        },
        showToast,
        activeVideo,
        openVideo: setActiveVideo,
        keywordOpen,
        setKeywordOpen,
      }}
    >
      {children}
      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </ContentContext.Provider>
  );
};

export function useContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used inside ContentProvider');
  return ctx;
}
