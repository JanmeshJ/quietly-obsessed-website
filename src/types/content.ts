export type DropCategory =
  | 'Prompt'
  | 'Workflow'
  | 'Checklist'
  | 'Links'
  | 'Template'
  | 'Anything';

export type DropPlatform = 'Instagram' | 'TikTok' | 'YouTube' | 'X' | 'Everywhere';

export interface ChecklistItem {
  id: string;
  text: string;
  hint?: string;
}

export interface StepItem {
  id: string;
  title: string;
  detail: string;
  snippet?: string;
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  description?: string;
  badge?: string;
}

export type DropBlock =
  | {
      id: string;
      type: 'prompt';
      label: string;
      content: string;
      note?: string;
      openInChatGPT?: boolean;
    }
  | {
      id: string;
      type: 'checklist';
      label: string;
      items: ChecklistItem[];
    }
  | {
      id: string;
      type: 'steps';
      label: string;
      items: StepItem[];
    }
  | {
      id: string;
      type: 'links';
      label: string;
      items: LinkItem[];
    }
  | {
      id: string;
      type: 'snippet';
      label: string;
      language?: string;
      content: string;
      note?: string;
    }
  | {
      id: string;
      type: 'callout';
      tone: 'tip' | 'note' | 'warn';
      label?: string;
      text: string;
    }
  | {
      id: string;
      type: 'cta';
      label: string;
      buttonText: string;
      url: string;
      secondaryText?: string;
    }
  | {
      /** The fill-in form for the 2027 vision board prompt */
      id: string;
      type: 'vision-prompt';
      label: string;
    };

export interface VideoWork {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  aspect: '9:16' | '16:9';
  duration: string;
  year: string;
  tools: string;
  posterUrl: string;
  videoUrl?: string;
  description: string;
  /** Optional comment-drop slug linked directly to this video */
  dropSlug?: string;
  featured?: boolean;
  kind: 'video' | 'experiment';
}

export interface Drop {
  id: string;
  slug: string;
  keyword: string;
  title: string;
  summary: string;
  category: DropCategory;
  platform: DropPlatform;
  publishedAt: string;
  status: 'published' | 'draft';
  /** Optional media still displayed on the drop page */
  coverUrl?: string;
  videoUrl?: string;
  estimatedTime?: string;
  blocks: DropBlock[];
}

export interface PortfolioContent {
  videos: VideoWork[];
  drops: Drop[];
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  handle: string;
  heroImage: string;
  instagramUrl: string;
  instagramDmUrl: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  xUrl?: string;
  email: string;
  dmTemplate: string;
}
