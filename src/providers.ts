import { DEFAULT_MODEL, SYSTEM_ONE_URL } from './request.js';

/** A host that answers System One requests (`model`, `state`, `questions`). */
export interface Provider {
  /** Full URL requests are POSTed to. */
  url: string;
  /** Environment variable holding the API key. */
  apiKeyEnv: string;
  defaultModel: string;
  /** Default question ceiling per request; unset means only tokens limit a batch. */
  maxQuestionsPerRequest?: number;
}

export const PROVIDERS = {
  typesafe: {
    url: SYSTEM_ONE_URL,
    apiKeyEnv: 'TYPESAFE_API_KEY',
    defaultModel: DEFAULT_MODEL,
  },
  openrouter: {
    url: 'https://openrouter.ai/api/v1/decisions',
    apiKeyEnv: 'OPENROUTER_API_KEY',
    defaultModel: '~typesafe/jev-latest',
    // Some models behind OpenRouter cap questions (Clef 64, Liquid 128 on their own APIs).
    maxQuestionsPerRequest: 64,
  },
} satisfies Record<string, Provider>;

export type ProviderId = keyof typeof PROVIDERS;

export const DEFAULT_PROVIDER: ProviderId = 'typesafe';

/** Looks a provider up by name; throws on an unknown one. */
export function getProvider(id: string = DEFAULT_PROVIDER): Provider {
  if (!Object.hasOwn(PROVIDERS, id)) {
    throw new Error(`unknown provider "${id}" (expected ${Object.keys(PROVIDERS).join(' or ')})`);
  }
  return PROVIDERS[id as ProviderId];
}
