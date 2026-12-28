import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Download,
  ExternalLink,
  MessageSquare,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../context/ContentContext';
import type {
  Drop,
  DropBlock,
  DropCategory,
  PortfolioContent,
  VideoWork,
} from '../types/content';
import { buildDropUrl, copyToClipboard } from '../utils/clipboard';
import { makeId, slugify } from '../utils/storage';

const BLOCK_TYPES: DropBlock['type'][] = [
  'prompt',
  'snippet',
  'checklist',
  'steps',
  'links',
  'callout',
  'cta',
];

function newBlock(type: DropBlock['type']): DropBlock {
  const id = makeId('b');
  if (type === 'prompt')
    return {
      id,
      type: 'prompt',
      label: 'Prompt',
      content: 'Cinematic shot of [subject], [lighting], 35mm film grain.',
      openInChatGPT: true,
    };
  if (type === 'checklist')
    return {
      id,
      type: 'checklist',
      label: 'Checklist',
      items: [{ id: makeId('c'), text: 'First item' }],
    };
  if (type === 'steps')
    return {
      id,
      type: 'steps',
      label: 'Steps',
      items: [{ id: makeId('s'), title: 'Step one', detail: 'Describe clearly.' }],
    };
  if (type === 'links')
    return {
      id,
      type: 'links',
      label: 'Links',
      items: [{ id: makeId('l'), title: 'Resource', url: 'https://', description: '' }],
    };
  if (type === 'snippet')
    return {
      id,
      type: 'snippet',
      label: 'Snippet',
      language: 'TEXT',
      content: 'Paste any text, hook, caption, or command here.',
    };
  if (type === 'callout')
    return { id, type: 'callout', tone: 'tip', label: 'Note', text: 'Short note.' };
  return {
    id,
    type: 'cta',
    label: 'Take action',
    buttonText: 'Open link',
    url: 'https://',
  };
}

export const ManagePage: React.FC = () => {
  const {
    videos,
    drops,
    addVideo,
    updateVideo,
    deleteVideo,
    addDrop,
    updateDrop,
    deleteDrop,
    importContent,
    resetContent,
    showToast,
  } = useContent();

  const [section, setSection] = useState<'videos' | 'drops'>('videos');
  const [selectedVideoId, setSelectedVideoId] = useState(videos[0]?.id ?? '');
  const [selectedDropId, setSelectedDropId] = useState(drops[0]?.id ?? '');
  const [copiedDm, setCopiedDm] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const localVideoRef = useRef<HTMLInputElement>(null);
  const localPosterRef = useRef<HTMLInputElement>(null);

  const handleLocalMedia = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'video' | 'poster'
  ) => {
    const file = e.target.files?.[0];
    if (!file || !activeVideo) return;
    const blobUrl = URL.createObjectURL(file);
    if (kind === 'video') {
      updateVideo({ ...activeVideo, videoUrl: blobUrl });
      showToast(`Previewing ${file.name} locally`);
    } else {
      updateVideo({ ...activeVideo, posterUrl: blobUrl });
      showToast(`Poster updated to ${file.name}`);
    }
    e.target.value = '';
  };

  const activeVideo = useMemo(
    () => videos.find((v) => v.id === selectedVideoId) ?? videos[0] ?? null,
    [videos, selectedVideoId]
  );
  const activeDrop = useMemo(
    () => drops.find((d) => d.id === selectedDropId) ?? drops[0] ?? null,
    [drops, selectedDropId]
  );

  const handleAddVideo = () => {
    const fresh: VideoWork = {
      id: makeId('vid'),
      slug: `film-${Math.random().toString(36).slice(2, 6)}`,
      title: 'Untitled Film',
      subtitle: 'Short visual study',
      aspect: '9:16',
      duration: '00:20',
      year: String(new Date().getFullYear()),
      tools: 'Veo · Resolve',
      posterUrl: '/media/video-obsidian.jpg',
      videoUrl: '',
      description: 'Short director note about the look, light, or model used.',
      kind: 'video',
    };
    addVideo(fresh);
    setSelectedVideoId(fresh.id);
    setSection('videos');
    showToast('Added video slot');
  };

  const handleAddDrop = () => {
    const code = Math.random().toString(36).slice(2, 6).toUpperCase();
    const fresh: Drop = {
      id: makeId('drop'),
      slug: `drop-${code.toLowerCase()}`,
      keyword: `CODE${code}`,
      title: 'New link page',
      summary: 'One clear line telling people what they will copy or do here.',
      category: 'Prompt',
      platform: 'Instagram',
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'published',
      blocks: [newBlock('prompt')],
    };
    addDrop(fresh);
    setSelectedDropId(fresh.id);
    setSection('drops');
    showToast('Added link page');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ videos, drops }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'content.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported content.json');
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PortfolioContent;
        if (!Array.isArray(parsed.videos) || !Array.isArray(parsed.drops)) {
          throw new Error('Bad format');
        }
        importContent(parsed);
        showToast('Imported content.json');
      } catch {
        showToast('Invalid content.json file');
      }
    };
    reader.readAsText(f);
    e.target.value = '';
  };

  const copyDm = async (drop: Drop) => {
    const url = buildDropUrl(drop.slug);
    const msg = SITE_CONFIG.dmTemplate
      .replace('{{keyword}}', drop.keyword)
      .replace('{{url}}', url);
    if (await copyToClipboard(msg)) {
      setCopiedDm(true);
      showToast('DM link copied');
      window.setTimeout(() => setCopiedDm(false), 1800);
    }
  };

  return (
    <div className="manage-page">
      <div className="manage-head">
        <div>
          <span className="section-index">Private Manager</span>
          <h1>Videos & Shared Links</h1>
          <p>
            Changes save locally in this browser. Drop real MP4/WebM files in{' '}
            <code className="mono">public/media/</code> and export{' '}
            <code className="mono">content.json</code> to commit them permanently.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn-solid btn-sm" onClick={handleAddVideo}>
            <Plus size={14} /> Video
          </button>
          <button type="button" className="btn-solid btn-sm" onClick={handleAddDrop}>
            <Plus size={14} /> Link
          </button>
          <button type="button" className="btn-outline btn-sm" onClick={exportJson}>
            <Download size={14} /> Export
          </button>
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={14} /> Import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={importJson}
            className="sr-only"
          />
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => {
              resetContent();
              showToast('Reset to starter content');
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      <div className="plain-tabs" style={{ marginBottom: 24 }}>
        <button
          type="button"
          className={`plain-tab ${section === 'videos' ? 'is-active' : ''}`}
          onClick={() => setSection('videos')}
        >
          Videos & Experiments ({videos.length})
        </button>
        <button
          type="button"
          className={`plain-tab ${section === 'drops' ? 'is-active' : ''}`}
          onClick={() => setSection('drops')}
        >
          Shared Links ({drops.length})
        </button>
      </div>

      {section === 'videos' ? (
        <div className="manage-grid">
          <div className="manage-list">
            {videos.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`manage-item ${activeVideo?.id === v.id ? 'is-selected' : ''}`}
                onClick={() => setSelectedVideoId(v.id)}
              >
                <span className="mono" style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                  {v.kind.toUpperCase()} · {v.aspect} · {v.duration}
                </span>
                <span style={{ fontSize: 15 }}>{v.title}</span>
              </button>
            ))}
          </div>

          {activeVideo && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="drop-upload-zone">
                <div>
                  <span className="spec-label">Instant local preview</span>
                  <span style={{ fontSize: 13.5, color: 'var(--ink-soft)' }}>
                    Pick an MP4/WebM or poster image from your computer to test it live in the screening room.
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => localVideoRef.current?.click()}
                  >
                    <Upload size={13} /> Choose video
                  </button>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => localPosterRef.current?.click()}
                  >
                    Choose poster
                  </button>
                  <input
                    ref={localVideoRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="sr-only"
                    onChange={(e) => handleLocalMedia(e, 'video')}
                  />
                  <input
                    ref={localPosterRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => handleLocalMedia(e, 'poster')}
                  />
                </div>
              </div>

              <div className="m-grid-2">
                <div className="m-field">
                  <label>Title</label>
                  <input
                    value={activeVideo.title}
                    onChange={(e) =>
                      updateVideo({ ...activeVideo, title: e.target.value })
                    }
                  />
                </div>
                <div className="m-field">
                  <label>Subtitle</label>
                  <input
                    value={activeVideo.subtitle}
                    onChange={(e) =>
                      updateVideo({ ...activeVideo, subtitle: e.target.value })
                    }
                  />
                </div>
                <div className="m-field">
                  <label>Section</label>
                  <select
                    value={activeVideo.kind}
                    onChange={(e) =>
                      updateVideo({
                        ...activeVideo,
                        kind: e.target.value as 'video' | 'experiment',
                      })
                    }
                  >
                    <option value="video">01 / AI Videos (9:16 strip)</option>
                    <option value="experiment">02 / Selected Work (16:10 grid)</option>
                  </select>
                </div>
                <div className="m-field">
                  <label>Aspect ratio</label>
                  <select
                    value={activeVideo.aspect}
                    onChange={(e) =>
                      updateVideo({
                        ...activeVideo,
                        aspect: e.target.value as '9:16' | '16:9',
                      })
                    }
                  >
                    <option value="9:16">9:16 Vertical</option>
                    <option value="16:9">16:9 Widescreen</option>
                  </select>
                </div>
                <div className="m-field">
                  <label>Video URL (.mp4 / .webm)</label>
                  <input
                    placeholder="/media/my-film.mp4 or https://..."
                    value={activeVideo.videoUrl ?? ''}
                    onChange={(e) =>
                      updateVideo({ ...activeVideo, videoUrl: e.target.value })
                    }
                  />
                </div>
                <div className="m-field">
                  <label>Poster image URL</label>
                  <input
                    placeholder="/media/poster.jpg"
                    value={activeVideo.posterUrl}
                    onChange={(e) =>
                      updateVideo({ ...activeVideo, posterUrl: e.target.value })
                    }
                  />
                </div>
                <div className="m-field">
                  <label>Tools used</label>
                  <input
                    value={activeVideo.tools}
                    onChange={(e) =>
                      updateVideo({ ...activeVideo, tools: e.target.value })
                    }
                  />
                </div>
                <div className="m-field">
                  <label>Duration</label>
                  <input
                    value={activeVideo.duration}
                    onChange={(e) =>
                      updateVideo({ ...activeVideo, duration: e.target.value })
                    }
                  />
                </div>
                <div className="m-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Linked Prompt / Page (optional)</label>
                  <select
                    value={activeVideo.dropSlug ?? ''}
                    onChange={(e) =>
                      updateVideo({
                        ...activeVideo,
                        dropSlug: e.target.value || undefined,
                      })
                    }
                  >
                    <option value="">None</option>
                    {drops.map((d) => (
                      <option key={d.id} value={d.slug}>
                        {d.keyword} — {d.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="m-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Director note</label>
                  <textarea
                    rows={3}
                    value={activeVideo.description}
                    onChange={(e) =>
                      updateVideo({ ...activeVideo, description: e.target.value })
                    }
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={() => {
                    deleteVideo(activeVideo.id);
                    setSelectedVideoId(videos.find((v) => v.id !== activeVideo.id)?.id ?? '');
                    showToast('Video removed');
                  }}
                >
                  <Trash2 size={14} /> Delete video
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="manage-grid">
          <div className="manage-list">
            {drops.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`manage-item ${activeDrop?.id === d.id ? 'is-selected' : ''}`}
                onClick={() => setSelectedDropId(d.id)}
              >
                <span className="mono" style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                  {d.keyword} · {d.category}
                </span>
                <span style={{ fontSize: 15 }}>{d.title}</span>
              </button>
            ))}
          </div>

          {activeDrop && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className={`btn-outline btn-sm ${copiedDm ? 'btn-copied' : ''}`}
                  onClick={() => copyDm(activeDrop)}
                >
                  {copiedDm ? <Check size={14} /> : <MessageSquare size={14} />}
                  {copiedDm ? 'DM copied' : 'Copy DM reply'}
                </button>
                <Link to={`/d/${activeDrop.slug}`} className="btn-solid btn-sm">
                  Open /d/{activeDrop.slug}
                  <ExternalLink size={13} />
                </Link>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={() => {
                    deleteDrop(activeDrop.id);
                    setSelectedDropId(drops.find((d) => d.id !== activeDrop.id)?.id ?? '');
                    showToast('Link deleted');
                  }}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>

              <div className="m-grid-2">
                <div className="m-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Title</label>
                  <input
                    value={activeDrop.title}
                    onChange={(e) =>
                      updateDrop({ ...activeDrop, title: e.target.value })
                    }
                  />
                </div>
                <div className="m-field">
                  <label>Keyword</label>
                  <input
                    value={activeDrop.keyword}
                    onChange={(e) =>
                      updateDrop({
                        ...activeDrop,
                        keyword: e.target.value.toUpperCase().replace(/\s+/g, ''),
                      })
                    }
                  />
                </div>
                <div className="m-field">
                  <label>URL Slug</label>
                  <input
                    value={activeDrop.slug}
                    onChange={(e) =>
                      updateDrop({ ...activeDrop, slug: slugify(e.target.value) })
                    }
                  />
                </div>
                <div className="m-field">
                  <label>Category</label>
                  <select
                    value={activeDrop.category}
                    onChange={(e) =>
                      updateDrop({
                        ...activeDrop,
                        category: e.target.value as DropCategory,
                      })
                    }
                  >
                    <option value="Prompt">Prompt</option>
                    <option value="Workflow">Workflow</option>
                    <option value="Template">Template</option>
                    <option value="Links">Links</option>
                    <option value="Checklist">Checklist</option>
                    <option value="Anything">Anything</option>
                  </select>
                </div>
                <div className="m-field">
                  <label>Optional cover image / video URL</label>
                  <input
                    value={activeDrop.coverUrl ?? ''}
                    onChange={(e) =>
                      updateDrop({ ...activeDrop, coverUrl: e.target.value })
                    }
                  />
                </div>
                <div className="m-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Summary</label>
                  <textarea
                    rows={2}
                    value={activeDrop.summary}
                    onChange={(e) =>
                      updateDrop({ ...activeDrop, summary: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                {activeDrop.blocks.map((blk) => (
                  <div key={blk.id} className="m-block-box">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span className="mono" style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--muted)' }}>
                        {blk.type}
                      </span>
                      <button
                        type="button"
                        className="btn-text"
                        onClick={() =>
                          updateDrop({
                            ...activeDrop,
                            blocks: activeDrop.blocks.filter((b) => b.id !== blk.id),
                          })
                        }
                      >
                        Remove
                      </button>
                    </div>

                    <div className="m-field">
                      <label>Label</label>
                      <input
                        value={blk.label ?? ''}
                        onChange={(e) =>
                          updateDrop({
                            ...activeDrop,
                            blocks: activeDrop.blocks.map((b) =>
                              b.id === blk.id ? { ...b, label: e.target.value } : b
                            ),
                          })
                        }
                      />
                    </div>

                    {(blk.type === 'prompt' || blk.type === 'snippet') && (
                      <div className="m-field">
                        <label>
                          {blk.type === 'prompt'
                            ? 'Prompt (use [variable] for fillable fields)'
                            : 'Snippet content'}
                        </label>
                        <textarea
                          rows={5}
                          className="mono"
                          value={blk.content}
                          onChange={(e) =>
                            updateDrop({
                              ...activeDrop,
                              blocks: activeDrop.blocks.map((b) =>
                                b.id === blk.id &&
                                (b.type === 'prompt' || b.type === 'snippet')
                                  ? { ...b, content: e.target.value }
                                  : b
                              ),
                            })
                          }
                        />
                      </div>
                    )}

                    {blk.type === 'callout' && (
                      <div className="m-field">
                        <label>Text</label>
                        <textarea
                          rows={2}
                          value={blk.text}
                          onChange={(e) =>
                            updateDrop({
                              ...activeDrop,
                              blocks: activeDrop.blocks.map((b) =>
                                b.id === blk.id && b.type === 'callout'
                                  ? { ...b, text: e.target.value }
                                  : b
                              ),
                            })
                          }
                        />
                      </div>
                    )}
                  </div>
                ))}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 18 }}>
                  {BLOCK_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="btn-outline btn-sm"
                      onClick={() =>
                        updateDrop({
                          ...activeDrop,
                          blocks: [...activeDrop.blocks, newBlock(t)],
                        })
                      }
                    >
                      + {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
