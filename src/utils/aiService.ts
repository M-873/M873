import { DatasetParser } from './datasetParser';
import { fetchFeaturesSafe } from './featuresSafeFetch';
import { soundEngine } from './soundEngine';

export interface AIAction {
  type: 'navigate' | 'external' | 'audio';
  target: string;
  label: string;
}

export interface AIResponse {
  content: string;
  language: 'EN' | 'BN';
  confidence: number;
  source: 'dataset' | 'ai' | 'system';
  action?: AIAction;
}

const INTERNAL_ROUTES: Array<{ keywords: string[]; path: string; label: string; description: string }> = [
  {
    keywords: ['dashboard', 'console', 'modules', 'module', 'features', 'feature', 'deshboard', 'deshbord'],
    path: '/dashboard',
    label: 'System Console (/dashboard)',
    description: 'The main M873 System Console showing all active and upcoming AI modules from the live database.',
  },
  {
    keywords: ['learn more', 'learnmore', 'specs', 'spec', 'about m873', 'documentation', 'docs', 'somporke', 'details', 'detail'],
    path: '/learn-more',
    label: 'System Specs (/learn-more)',
    description: 'Documentation page explaining M873 Mission Protocol, Vision, and System Capabilities.',
  },
  {
    keywords: ['owner login', 'owner dashboard', 'owner console', 'admin', 'malik', 'owner panel'],
    path: '/owner/login',
    label: 'Owner Console (/owner/login)',
    description: 'Protected Owner authentication portal to access the Owner Dashboard for managing features, user roles, and datasets.',
  },
  {
    keywords: ['profile', 'account', 'my profile', 'user profile'],
    path: '/profile',
    label: 'User Profile (/profile)',
    description: 'Displays the signed-in operator account email, creation date, and sign-out controls.',
  },
  {
    keywords: ['login', 'sign in', 'signin', 'auth', 'register', 'signup', 'sign up', 'log in'],
    path: '/auth',
    label: 'Authentication (/auth)',
    description: 'User login and registration portal powered by Supabase Auth.',
  },
  {
    keywords: ['home', 'landing', 'main page', 'start page', 'shuru'],
    path: '/',
    label: 'Home (/)',
    description: 'M873 Autonomous AI Solutions landing page with hero HUD, MOD_01–MOD_03 cards, Operator Profile modal, and Mini Bot.',
  },
];

const SYSTEM_FULL_OVERVIEW =
  'M873 (AI_CORE // v2.6) is an Autonomous AI Solutions platform founded by Md. Mahfuzul Islam (EEE, Northern University Bangladesh, Dhaka). ' +
  'System Pages: Home (/), System Console (/dashboard), System Specs (/learn-more), User Auth (/auth), User Profile (/profile), and Owner Console (/owner/login & /owner/dashboard). ' +
  'UI & Tech: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Supabase (Auth, Postgres, RLS), Nothing-OS dot-matrix typography (DotGothic16 + JetBrains Mono), blurred 101010 binary backdrop, Web Audio click SFX & ambient music, and free-roaming MINI_BOT.';

export class AIService {
  private datasetParser: DatasetParser;
  private m873Keywords: string[] = [
    'm873', 'mahfuzul', 'islam', 'm873 platform', 'm873 website', 'm873 owner',
    'northern university', 'eee', 'electrical electronic engineering', 'dhaka',
    'bangladesh', 'm873 features', 'm873 ai', 'm873 solutions', 'simple ai',
    'ai platform', 'ai learning', 'ai training', 'm873 simple ai solutions'
  ];

  constructor(datasetParser: DatasetParser) {
    this.datasetParser = datasetParser;
  }

  private isM873Related(question: string): boolean {
    const lowerQuestion = question.toLowerCase();
    return this.m873Keywords.some(keyword => lowerQuestion.includes(keyword.toLowerCase()));
  }

  private detectLanguage(text: string): 'EN' | 'BN' {
    const bengaliRegex = /[\u0980-\u09FF]/;
    return bengaliRegex.test(text) ? 'BN' : 'EN';
  }

  private async trySystemCommand(question: string, language: 'EN' | 'BN'): Promise<AIResponse | null> {
    const lower = question.trim().toLowerCase();

    // Audio / Sound commands (English + Avro/Banglish)
    if (
      /(mute|turn off|disable|stop|off|bondho|bondo|bandho|chup).*(sound|audio|music|sfx|gaan|gan|awaj|awaaz)/.test(lower) ||
      /^(mute|sound off|audio off|music off|sound bondho|music bondho)$/.test(lower)
    ) {
      soundEngine.setEnabled(false);
      return {
        content: language === 'BN' ? 'সিস্টেম সাউন্ড ও মিউজিক বন্ধ করা হয়েছে।' : 'System audio & background music muted.',
        language,
        confidence: 1,
        source: 'system',
        action: { type: 'audio', target: 'off', label: 'Mute Audio' },
      };
    }

    if (
      /(unmute|turn on|enable|play|start|on|chalu|koro).*(sound|audio|music|sfx|gaan|gan|awaj|awaaz)/.test(lower) ||
      /^(unmute|sound on|audio on|music on|sound chalu|music chalu)$/.test(lower)
    ) {
      soundEngine.setEnabled(true);
      return {
        content: language === 'BN' ? 'সিস্টেম সাউন্ড ও মিউজিক চালু করা হয়েছে।' : 'System audio & background music enabled.',
        language,
        confidence: 1,
        source: 'system',
        action: { type: 'audio', target: 'on', label: 'Enable Audio' },
      };
    }

    // Check if user wants to open/launch/navigate (English + Avro/Banglish + Bengali)
    const openMatch =
      lower.match(/^(?:please\s+)?(?:open|launch|start|go to|navigate to|show|visit|khulo|kholo|dekhao|dekhau|chalao|jao|খোলো|খুলুন|দেখাও|যাও)\s+(.+)$/i) ||
      lower.match(/^(.+?)\s+(?:open koro|open kor|khulo|kholo|dekhao|dekhau|chalao|e jao|te jao|খোলো|খুলো|দেখাও|চালু করো)$/i);

    if (!openMatch) return null;

    const targetRaw = openMatch[1].trim().replace(/[.!?]+$/, '');

    // 1. Check live Supabase features/modules by title (strictly registered M873 modules)
    try {
      const { data: features } = await fetchFeaturesSafe();
      if (features && features.length > 0) {
        const matchedFeature = features.find((f) => {
          const t = f.title.toLowerCase();
          return t.includes(targetRaw) || targetRaw.includes(t);
        });
        if (matchedFeature) {
          if (matchedFeature.link && /^https?:\/\//i.test(matchedFeature.link)) {
            return {
              content: `Opening M873 module "${matchedFeature.title}"...`,
              language,
              confidence: 1,
              source: 'system',
              action: { type: 'external', target: matchedFeature.link, label: matchedFeature.title },
            };
          }
          return {
            content: `Opening M873 module "${matchedFeature.title}"...`,
            language,
            confidence: 1,
            source: 'system',
            action: { type: 'navigate', target: `/upcoming/${matchedFeature.id}`, label: matchedFeature.title },
          };
        }
      }
    } catch {
      // ignore lookup error and continue to internal routes
    }

    // 1.5 Check registered M873 live apps (AutoOD, Mess Meal Manager)
    if (/(autood|auto od|auto-od|object detection)/.test(targetRaw)) {
      return {
        content: 'Opening M873 module "AutoOD"...',
        language,
        confidence: 1,
        source: 'system',
        action: { type: 'external', target: 'https://auto-od.vercel.app/', label: 'AutoOD' },
      };
    }

    if (/(mess meal|hme2|hostel meal)/.test(targetRaw)) {
      return {
        content: 'Opening M873 module "Mess Meal Manager"...',
        language,
        confidence: 1,
        source: 'system',
        action: { type: 'external', target: 'https://hme2-6e382.web.app/', label: 'Mess Meal Manager' },
      };
    }

    if (/(fa video|fa studio|video studio)/.test(targetRaw)) {
      return {
        content: 'Opening M873 module "FA Video Studio"...',
        language,
        confidence: 1,
        source: 'system',
        action: {
          type: 'external',
          target: 'https://huggingface.co/spaces/Mahfuzul873/fa-video-studio',
          label: 'FA Video Studio',
        },
      };
    }

    // 2. Check internal M873 app routes
    for (const route of INTERNAL_ROUTES) {
      if (route.keywords.some((kw) => targetRaw.includes(kw))) {
        return {
          content: `Opening ${route.label}...`,
          language,
          confidence: 1,
          source: 'system',
          action: { type: 'navigate', target: route.path, label: route.label },
        };
      }
    }

    // 3. Strictly block anything outside M873 system
    return {
      content:
        'I can only open pages and modules inside the M873 system. Try: "open dashboard", "open learn more", "open profile", "open owner login", or an M873 module like "open Mess Meal Manager".',
      language,
      confidence: 1,
      source: 'system',
    };
  }

  private async trySystemInfoQuery(question: string, language: 'EN' | 'BN'): Promise<AIResponse | null> {
    const lower = question.toLowerCase().trim();

    // Full system details
    if (
      /(system|m873).*(detail|details|info|information|about|ki|kemon|architecture|overview|sob|shob|full|কী|কি|বিস্তারিত|সম্পর্কে)/.test(lower) ||
      /(full details|system details|system somporke|m873 somporke|m873 ki|ei site ki|website ki|সিস্টেম সম্পর্কে|এম৮৭৩)/.test(lower)
    ) {
      if (language === 'BN') {
        return {
          content:
            'M873 হলো Md. Mahfuzul Islam তৈরি একটি স্বয়ংক্রিয় AI প্ল্যাটফর্ম। এতে Home, System Console (ড্যাশবোর্ড), System Specs, Profile এবং Owner Console রয়েছে।',
          language: 'BN',
          confidence: 1,
          source: 'system',
        };
      }
      let moduleListText = '';
      try {
        const { data: features } = await fetchFeaturesSafe();
        if (features && features.length > 0) {
          moduleListText =
            ' Registered Modules: ' +
            features.map((f) => `${f.title} (${f.status || 'upcoming'})`).join(', ') +
            '.';
        }
      } catch {
        // ignore
      }
      return {
        content: SYSTEM_FULL_OVERVIEW + moduleListText,
        language: 'EN',
        confidence: 1,
        source: 'system',
      };
    }

    // Owner / Founder info (English + Avro/Banglish + Bengali)
    if (/(owner|founder|creator|malik|banai|baniyeche|created|made|mahfuzul|contact|email|phone|number|github|linkedin|মালিক|নির্মাতা|তৈরি|কে)/.test(lower)) {
      return {
        content:
          language === 'BN'
            ? 'M873 তৈরি করেছেন Md. Mahfuzul Islam। তিনি Northern University Bangladesh-এর EEE বিভাগের স্নাতক এবং ঢাকা, বাংলাদেশ থেকে এটি পরিচালনা করেন।'
            : 'M873 was created by Md. Mahfuzul Islam (Lead Architect, EEE graduate from Northern University Bangladesh, Dhaka). Contact: mahfuzulislam873@gmail.com | Phone: +8801710400751 | GitHub: github.com/mahfuzul873 | LinkedIn: linkedin.com/in/mahfuzul873.',
        language,
        confidence: 1,
        source: 'system',
      };
    }

    // Modules / Features list (English + Avro/Banglish)
    if (/(module|modules|feature|features|ki ki ace|ki ki ache|koyta|project|projects|app|apps)/.test(lower)) {
      try {
        const { data: features } = await fetchFeaturesSafe();
        if (features && features.length > 0) {
          const summary = features
            .map((f, i) => `${i + 1}. ${f.title} [${(f.status || 'upcoming').toUpperCase()}]${f.description ? `: ${f.description}` : ''}`)
            .join('\n');
          return {
            content: `M873 System Modules (${features.length}):\n${summary}`,
            language: 'EN',
            confidence: 1,
            source: 'system',
          };
        }
      } catch {
        // fallback below
      }
    }

    // Specific live module inquiry (e.g. "mess meal manager ki", "autood somporke bolo", "wherenow")
    try {
      const { data: features } = await fetchFeaturesSafe();
      if (features && features.length > 0) {
        const matched = features.find((f) => lower.includes(f.title.toLowerCase()));
        if (matched) {
          return {
            content: `${matched.title} [${(matched.status || 'upcoming').toUpperCase()}]: ${
              matched.description || 'Registered M873 system module.'
            }${matched.link ? ` (Say "open ${matched.title}" to launch it.)` : ''}`,
            language: 'EN',
            confidence: 1,
            source: 'system',
          };
        }
      }
    } catch {
      // ignore
    }

    // Specific internal page inquiry
    for (const route of INTERNAL_ROUTES) {
      if (route.keywords.some((kw) => lower.includes(kw)) && /(ki|what|about|somporke|info|detail)/.test(lower)) {
        return {
          content: `${route.label}: ${route.description} Say "open ${route.keywords[0]}" to navigate there.`,
          language: 'EN',
          confidence: 1,
          source: 'system',
        };
      }
    }

    // Tech stack / UI / Robot / Sound info
    if (/(tech|stack|font|ui|design|robot|bot|sound|music|audio|101010|binary)/.test(lower)) {
      return {
        content:
          'M873 UI uses Nothing-OS inspired DotGothic16 & JetBrains Mono typography, a blurred 101010 running binary backdrop, Web Audio synthesized click SFX + ambient music (toggle at bottom-left), and me, the free-roaming M873 MINI_BOT built on React 18, TypeScript, Tailwind CSS, and Supabase.',
        language: 'EN',
        confidence: 0.95,
        source: 'system',
      };
    }

    return null;
  }

  private tryMathEvaluation(question: string): string | null {
    const cleaned = question
      .toLowerCase()
      .replace(/^(what is|calculate|solve|eval|=)\s*/i, '')
      .replace(/[?]/g, '')
      .trim();

    if (!/^[0-9+\-*/().\s%^]+$/.test(cleaned) || !/[+\-*/%^]/.test(cleaned)) {
      return null;
    }

    try {
      const expr = cleaned.replace(/\^/g, '**');
      const result = Function(`"use strict"; return (${expr});`)();
      if (typeof result === 'number' && Number.isFinite(result)) {
        return `Result: ${cleaned} = ${result}`;
      }
    } catch {
      return null;
    }
    return null;
  }

  private async fetchGeneralAnswer(question: string): Promise<string | null> {
    const cleanQuery = question
      .replace(/^(what is|who is|tell me about|explain|define|about|what are)\s+/i, '')
      .replace(/[?!.]+$/g, '')
      .trim();

    if (!cleanQuery || cleanQuery.length < 2) return null;

    try {
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(cleanQuery)}&limit=1&namespace=0&format=json&origin=*`;
      const searchRes = await fetch(searchUrl);
      if (!searchRes.ok) return null;
      const searchData = (await searchRes.json()) as [string, string[]];
      const topTitle = searchData?.[1]?.[0];
      if (!topTitle) return null;

      const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topTitle)}`;
      const summaryRes = await fetch(summaryUrl);
      if (!summaryRes.ok) return null;
      const summaryData = (await summaryRes.json()) as { extract?: string };
      if (summaryData.extract) {
        return summaryData.extract;
      }
    } catch {
      return null;
    }
    return null;
  }

  public async generateResponse(question: string): Promise<AIResponse> {
    const language = this.detectLanguage(question);

    // 1. Strict in-system open/audio commands (supports English & Avro/Banglish)
    const commandResponse = await this.trySystemCommand(question, language);
    if (commandResponse) {
      return commandResponse;
    }

    // 2. Full M873 system knowledge (pages, live modules, owner, UI/tech, Avro/Banglish/Bengali)
    const systemInfo = await this.trySystemInfoQuery(question, language);
    if (systemInfo) {
      return systemInfo;
    }

    // 3. Quick math calculation
    const mathAnswer = this.tryMathEvaluation(question);
    if (mathAnswer) {
      return {
        content: mathAnswer,
        language,
        confidence: 1.0,
        source: 'ai',
      };
    }

    // 4. Time/date or greetings (English + Avro/Banglish)
    const lower = question.toLowerCase().trim();
    if (/^(hi|hello|hey|assalamu|salam|kemon acho|kamon acho|good morning|good afternoon|good evening)\b/.test(lower)) {
      return {
        content: language === 'BN'
          ? 'হ্যালো! আমি M873 রোবট। M873 সিস্টেমের সব তথ্য বা যেকোনো প্রশ্ন করতে পারেন, অথবা "open dashboard" / "dashboard khulo" লিখে সিস্টেম পেজ ওপেন করতে পারেন।'
          : 'Hello! I am M873 MINI_BOT. Ask me anything about the M873 system or any general topic, or say "open dashboard" / "dashboard khulo" to open system pages & modules.',
        language,
        confidence: 1.0,
        source: 'ai',
      };
    }

    if (/\b(time|date|today|somoy|shomoy|ajke)\b/.test(lower)) {
      const now = new Date();
      return {
        content: `Current system time: ${now.toLocaleTimeString()} | Date: ${now.toLocaleDateString()}.`,
        language,
        confidence: 1.0,
        source: 'system',
      };
    }

    // 5. M873 Dataset lookup
    if (this.isM873Related(question)) {
      const datasetAnswer = this.datasetParser.findAnswer(question);
      if (datasetAnswer) {
        return {
          content: datasetAnswer,
          language,
          confidence: 0.9,
          source: 'dataset',
        };
      }
    }

    // 6. General knowledge lookup (informational only; never opens external sites)
    const wikiAnswer = await this.fetchGeneralAnswer(question);
    if (wikiAnswer) {
      return {
        content: wikiAnswer,
        language,
        confidence: 0.85,
        source: 'ai',
      };
    }

    // 7. Fallback
    return {
      content: language === 'BN'
        ? 'আমি M873 সিস্টেমের প্রতিটি পেজ ও মডিউল সম্পর্কে জানি। জিজ্ঞাসা করতে পারেন "system details", "owner ke?", "ki ki module ache?" অথবা "dashboard khulo"।'
        : 'I know all M873 system pages, modules, and details, and can answer general questions too. Try "system details", "ki ki module ache?", or "dashboard khulo" (strictly inside M873).',
      language,
      confidence: 0.5,
      source: 'ai',
    };
  }
}

export const createAIService = async (): Promise<AIService | null> => {
  try {
    const { loadDataset } = await import('./datasetParser');
    const datasetParser = await loadDataset();

    if (!datasetParser) {
      console.error('Failed to load dataset for AI service');
      return null;
    }

    return new AIService(datasetParser);
  } catch (error) {
    console.error('Failed to create AI service:', error);
    return null;
  }
};
