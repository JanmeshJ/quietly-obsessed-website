import type { PortfolioContent } from '../types/content';

/**
 * Starter portfolio videos, visual experiments, and comment-keyword drops.
 *
 * Replace posterUrl/videoUrl with your own real files placed inside public/media/
 * (or external MP4/WebM URLs), or manage everything visually at /manage and
 * export content.json to commit your updates permanently.
 */
export const STARTER_CONTENT: PortfolioContent = {
  videos: [
    {
      id: 'vid-obsidian',
      slug: 'obsidian-fluid',
      title: 'Obsidian Fluid',
      subtitle: 'Macro liquid chrome study',
      aspect: '9:16',
      duration: '00:18',
      year: '2026',
      tools: 'Veo · After Effects',
      posterUrl: '/media/video-obsidian.jpg',
      description:
        'A quiet study in surface tension and silver rim lighting. Generated at 24fps with controlled slow-motion camera drift and graded down to pure obsidian.',
      dropSlug: 'obsidian-chrome-prompt',
      featured: true,
      kind: 'video',
    },
    {
      id: 'vid-monolith',
      slug: 'black-monolith',
      title: 'Still Water, Black Slab',
      subtitle: 'Scale & atmosphere test',
      aspect: '9:16',
      duration: '00:24',
      year: '2026',
      tools: 'Veo · Resolve',
      posterUrl: '/media/video-monolith.jpg',
      description:
        'Testing extreme negative space and low overcast contrast with one solitary figure to anchor monumental scale.',
      dropSlug: 'cinematic-reel-script',
      kind: 'video',
    },
    {
      id: 'vid-lightshaft',
      slug: 'four-pm-concrete',
      title: 'Four PM Concrete',
      subtitle: 'Single-source tungsten beam',
      aspect: '9:16',
      duration: '00:15',
      year: '2026',
      tools: 'Sora · Premiere',
      posterUrl: '/media/video-lightshaft.jpg',
      description:
        'Architectural shadow choreography using one hard diagonal shaft of late-afternoon light cutting through suspended dust.',
      dropSlug: 'lighting-grade-notes',
      kind: 'video',
    },
    {
      id: 'vid-lens',
      slug: 'glass-and-void',
      title: 'Glass & Void',
      subtitle: 'Anamorphic optical study',
      aspect: '9:16',
      duration: '00:21',
      year: '2026',
      tools: 'Runway · Resolve',
      posterUrl: '/media/video-lens.jpg',
      description:
        'Close-up lens refraction study built from a single tungsten specular highlight reflecting inside vintage coated elements.',
      dropSlug: 'scroll-stopping-first-lines',
      kind: 'video',
    },
    {
      id: 'exp-nightdrive',
      slug: 'coastal-overpass',
      title: 'Coastal Overpass',
      subtitle: 'Nocturnal film sequence & color pipeline',
      aspect: '16:9',
      duration: '00:42',
      year: '2026',
      tools: 'Veo · DaVinci Resolve · Sound Design',
      posterUrl: '/media/work-nightdrive.jpg',
      description:
        'Full 16:9 nocturnal sequence focused on subtle fog roll-off, wet tarmac reflections, and restrained halation on the taillights.',
      dropSlug: 'lighting-grade-notes',
      kind: 'experiment',
    },
    {
      id: 'exp-stage',
      slug: 'halo-soundstage',
      title: 'Halo Soundstage',
      subtitle: 'Spatial lighting study & web direction',
      aspect: '16:9',
      duration: '00:36',
      year: '2026',
      tools: 'Blender · AI Video · React',
      posterUrl: '/media/work-stage.jpg',
      description:
        'Combining minimal brutalist set design with black mirror water planes to test circular overhead diffusion and symmetry.',
      dropSlug: 'quiet-creator-stack',
      kind: 'experiment',
    },
  ],
  drops: [
    {
      id: 'drop-vision-board',
      slug: 'vision-board',
      keyword: '2027',
      title: 'Make your own 2027 vision board',
      summary:
        'The prompt behind my vision board app, the one that also tracks progress. Add your name, goals and style, then paste it into any AI that can build apps.',
      category: 'Prompt',
      platform: 'Instagram',
      publishedAt: '2027-01-01',
      status: 'published',
      coverUrl: '/media/vision-board.jpg',
      estimatedTime: '5 min',
      blocks: [
        {
          id: 'b-vb-1',
          type: 'vision-prompt',
          label: 'Make it yours',
        },
        {
          id: 'b-vb-2',
          type: 'steps',
          label: 'If it needs another push',
          items: [
            {
              id: 's-vb-1',
              title: 'It stopped halfway',
              detail: 'Long builds can pause, mostly on free plans. Send this as your next message.',
              snippet:
                'Continue exactly where you stopped. Do not start again, and do not shorten or remove anything you already built.',
            },
            {
              id: 's-vb-2',
              title: 'Something is broken',
              detail: 'Say what you did, what should have happened, and what happened instead.',
              snippet:
                'When I [what you did], I expected [what should happen], but [what happened instead]. Find the cause, fix only that, and check that my saved data is still there after a refresh.',
            },
            {
              id: 's-vb-3',
              title: 'You want your own photos in it',
              detail: 'Attach them first. Your photos make the biggest difference.',
              snippet:
                'I am attaching photos. Use them for these goals: [photo 1 = goal, photo 2 = goal]. Keep faces inside the frame, shrink the files before saving, and keep the "Change photo" button.',
            },
            {
              id: 's-vb-4',
              title: 'It looks plain',
              detail: 'This changes only the design, not how the app works.',
              snippet:
                'Improve only the design. Make the pictures bigger, give everything more space, use the fonts and colours from my first message, and make my vision board the most beautiful screen. Do not change how anything works.',
            },
            {
              id: 's-vb-5',
              title: 'You want it on your phone',
              detail: 'It can sit on your home screen like any other app.',
              snippet:
                "Make this app work offline and installable on my phone's home screen. Then give me the simplest free way to put it online, step by step. My data must stay in my browser.",
            },
          ],
        },
      ],
    },
    {
      id: 'drop-subscalendar',
      slug: 'subscalendar',
      keyword: 'CALENDAR',
      title: 'SubsCalendar: see what your subscriptions cost you',
      summary: 'A free calendar for every renewal, in rupees. No sign-up needed.',
      category: 'Links',
      platform: 'Instagram',
      publishedAt: '2026-12-28',
      status: 'published',
      estimatedTime: '1 min',
      blocks: [
        {
          id: 'b-sc-1',
          type: 'cta',
          label: 'Free web app',
          buttonText: 'Open SubsCalendar',
          url: 'https://subscalendar.vercel.app/',
          secondaryText:
            'It opens with sample subscriptions. Use Settings, then Clear all data, to add your own.',
        },
      ],
    },
    {
      id: 'drop-obsidian',
      slug: 'obsidian-chrome-prompt',
      keyword: 'OBSIDIAN',
      title: 'Liquid obsidian chrome macro prompt',
      summary:
        'The exact camera, material, and lighting prompt behind the Obsidian Fluid short — fill in your motion speed and mood.',
      category: 'Prompt',
      platform: 'Instagram',
      publishedAt: '2026-12-27',
      status: 'published',
      coverUrl: '/media/video-obsidian.jpg',
      estimatedTime: '2 min',
      blocks: [
        {
          id: 'b-ob-1',
          type: 'prompt',
          label: 'Video generation prompt',
          openInChatGPT: true,
          content: `Ultra-cinematic macro film shot on a 100mm anamorphic lens, 24fps.
Subject: [subject material] suspended in pitch-black darkness, rippling in [motion speed] slow motion.
Lighting: one razor-sharp soft silver rim light grazing the curved edges from upper left, deep crushed obsidian shadows everywhere else, zero color wash.
Camera: imperceptibly slow push-in, shallow depth of field, subtle organic 35mm film grain.
Mood: [mood].
No text, no logos, no bright neon, no harsh digital sharpen.`,
          note: 'Generate 3–4 takes and slow the cleanest clip to 70% speed with optical flow before adding quiet low-end room tone.',
        },
        {
          id: 'b-ob-2',
          type: 'steps',
          label: 'Finishing pass in Resolve',
          items: [
            {
              id: 's-ob-1',
              title: 'Lift nothing, protect the blacks',
              detail:
                'Anchor shadows right above clipping (IRE 2–4) so dark footage holds smooth grain on OLED phones instead of banding.',
            },
            {
              id: 's-ob-2',
              title: 'Subtle halation only on peaks',
              detail:
                'Apply a whisper of monochrome bloom at threshold 0.92 to mimic coated glass without turning highlights muddy.',
            },
            {
              id: 's-ob-3',
              title: 'Export high-bitrate H.264',
              detail:
                '1080×1920 at 24fps, 25–30 Mbps CBR. Instagram compression crushes fine grain if your source file is under 12 Mbps.',
            },
          ],
        },
      ],
    },
    {
      id: 'drop-cinema',
      slug: 'cinematic-reel-script',
      keyword: 'CINEMA',
      title: 'Turn rough notes into a quiet short-film script',
      summary:
        'Swap in your topic, length, and pacing to draft a restrained voiceover and shot list with zero filler.',
      category: 'Prompt',
      platform: 'Instagram',
      publishedAt: '2026-12-23',
      status: 'published',
      coverUrl: '/media/video-monolith.jpg',
      estimatedTime: '2 min',
      blocks: [
        {
          id: 'b-cin-1',
          type: 'prompt',
          label: 'Director script prompt',
          openInChatGPT: true,
          content: `Act as a minimalist documentary director. Turn my rough idea into a calm [length] short-film script about [topic].

Tone & pacing: [tone].
Rules:
- Open with one unmistakable visual frame in the first 2 seconds. Zero "Hey guys" or loud hooks.
- Keep spoken lines sparse so silence and ambient sound do half the work.
- Pair every line with one exact shot, lens focal length, camera move, and sound cue.
- Close on a subtle call to comment a single keyword.

Output:
1. Opening image (0–2s)
2. Shot list table (Time | Line | Frame | Sound)
3. 3 understated caption lines`,
        },
        {
          id: 'b-cin-2',
          type: 'callout',
          tone: 'tip',
          label: 'Quick trick',
          text: 'Record your voiceover first at 85% of your normal speaking speed. Cut visuals to the breaths, not the beat drops.',
        },
      ],
    },
    {
      id: 'drop-grade',
      slug: 'lighting-grade-notes',
      keyword: 'GRADE',
      title: 'Restrained nocturnal color & lighting rules',
      summary:
        'The checklist and prompt descriptors I lean on to keep AI footage looking shot on film instead of rendered.',
      category: 'Workflow',
      platform: 'YouTube',
      publishedAt: '2026-12-19',
      status: 'published',
      coverUrl: '/media/work-nightdrive.jpg',
      estimatedTime: '3 min',
      blocks: [
        {
          id: 'b-gr-1',
          type: 'snippet',
          label: 'Go-to cinematography suffix',
          language: 'TEXT',
          content: `shot on 35mm Kodak Vision3 500T, single motivated light source, soft highlight roll-off, deep velvety shadows, subtle natural film grain, restrained desaturated palette, optical lens falloff, no CGI gloss, no oversharpening`,
        },
        {
          id: 'b-gr-2',
          type: 'checklist',
          label: 'Before you export',
          items: [
            {
              id: 'c-gr-1',
              text: 'Remove every unnecessary saturated accent from the shadows',
            },
            {
              id: 'c-gr-2',
              text: 'Match grain scale across every cut so shots share one texture',
            },
            {
              id: 'c-gr-3',
              text: 'Add one continuous ambient bed underneath all sound cuts',
            },
            {
              id: 'c-gr-4',
              text: 'Watch once at low phone brightness to verify midtone contrast',
            },
          ],
        },
      ],
    },
    {
      id: 'drop-hooks',
      slug: 'scroll-stopping-first-lines',
      keyword: 'HOOKS',
      title: '12 quiet opening lines that hold attention',
      summary:
        'Copyable first lines that earn the watch without screaming, fake urgency, or clickbait.',
      category: 'Template',
      platform: 'TikTok',
      publishedAt: '2026-12-14',
      status: 'published',
      coverUrl: '/media/video-lens.jpg',
      estimatedTime: '2 min',
      blocks: [
        {
          id: 'b-hk-1',
          type: 'snippet',
          label: 'Opening lines',
          language: 'TEXT',
          content: `01. I stopped trying to make it loud. Here is what happened.
02. Most AI video looks fake because of one lighting mistake.
03. Here is the entire frame built from a single sentence.
04. Watch what happens when you hold a shot for five full seconds.
05. Nobody notices the grain until you take it away.
06. I deleted six presets and kept only this one pipeline.
07. The difference between generated and directed is restraint.
08. One lens, one shadow, no transitions.
09. Save this before your next late-night render.
10. I spent an hour tuning one reflection so you do not have to.
11. Stop chasing viral templates — build one visual language.
12. Full prompt is one link away if you want to test it.`,
        },
      ],
    },
    {
      id: 'drop-stack',
      slug: 'quiet-creator-stack',
      keyword: 'STACK',
      title: 'Tools I keep open every week',
      summary:
        'Video models, grading software, hosting, and comment-to-DM automation — zero sponsor fluff.',
      category: 'Links',
      platform: 'Everywhere',
      publishedAt: '2026-12-09',
      status: 'published',
      coverUrl: '/media/work-stage.jpg',
      estimatedTime: '3 min',
      blocks: [
        {
          id: 'b-st-1',
          type: 'links',
          label: 'Video & image generation',
          items: [
            {
              id: 'l-st-1',
              title: 'DaVinci Resolve',
              url: 'https://www.blackmagicdesign.com/products/davinciresolve',
              description: 'Primary grading, optical flow retiming, and grain matching.',
              badge: 'Free',
            },
            {
              id: 'l-st-2',
              title: 'Blender',
              url: 'https://www.blender.org/',
              description: 'Quick blocking and camera moves for guiding AI video renders.',
              badge: 'Open Source',
            },
          ],
        },
        {
          id: 'b-st-2',
          type: 'links',
          label: 'Web & comment-to-DM',
          items: [
            {
              id: 'l-st-3',
              title: 'Vercel',
              url: 'https://vercel.com/',
              description: 'Fast static hosting with instant clean URLs for every drop.',
              badge: 'Free tier',
            },
            {
              id: 'l-st-4',
              title: 'ManyChat',
              url: 'https://manychat.com/',
              description: 'Automatically DM viewers the exact /d/keyword link on comment.',
              badge: 'Automation',
            },
          ],
        },
      ],
    },
    {
      id: 'drop-vault',
      slug: 'idea-capture-system',
      keyword: 'VAULT',
      title: 'How I archive prompts & film references',
      summary:
        'Three folders and one plain-text template so no shot idea or working prompt disappears.',
      category: 'Workflow',
      platform: 'X',
      publishedAt: '2026-12-02',
      status: 'published',
      estimatedTime: '2 min',
      blocks: [
        {
          id: 'b-vl-1',
          type: 'steps',
          label: 'Folder structure',
          items: [
            {
              id: 's-vl-1',
              title: '01 / References',
              detail:
                'Drop raw frames, lighting stills, and sound snippets the moment something catches your eye.',
            },
            {
              id: 's-vl-2',
              title: '02 / Tests',
              detail:
                'Keep prompts right beside their exact output filename so you can reproduce a look months later.',
            },
            {
              id: 's-vl-3',
              title: '03 / Shipped',
              detail:
                'Pair the final exported film with its comment keyword and live /d/slug URL.',
            },
          ],
        },
        {
          id: 'b-vl-2',
          type: 'snippet',
          label: 'Shot log template',
          language: 'MARKDOWN',
          content: `Title:
Keyword:
Aspect / FPS: 9:16 · 24fps
Model / Tools:
Exact Prompt:
Grade Notes:
Drop Link: /d/`,
        },
      ],
    },
  ],
};
