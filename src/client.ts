import { getProvider } from './providers.js';
import { buildJevRequest, parseJevResponse } from './request.js';
import type { JevAsker, JevQuestions, JevResponse, JevState } from './types.js';

export interface JevClientOptions {
  /** `typesafe` (default) or `openrouter`; sets the defaults below. */
  provider?: string;
  /** Defaults to the provider's environment variable, e.g. `TYPESAFE_API_KEY`. */
  apiKey?: string;
  /** Defaults to the provider's default model. */
  model?: string;
  /** Full endpoint URL. Defaults to the provider's. */
  baseUrl?: string;
  /** Defaults to the global `fetch`. */
  fetch?: typeof fetch;
}

/** Asks Jev over HTTP with the global `fetch` (or an injected one). */
export class JevClient implements JevAsker {
  private readonly apiKey: string;
  private readonly apiKeyEnv: string;
  private readonly model: string;
  private readonly baseUrl: string;
  private readonly fetcher: typeof fetch;

  constructor(options: JevClientOptions = {}) {
    const provider = getProvider(options.provider);
    this.apiKeyEnv = provider.apiKeyEnv;
    this.apiKey = options.apiKey ?? process.env[provider.apiKeyEnv] ?? '';
    this.model = options.model ?? provider.defaultModel;
    this.baseUrl = options.baseUrl ?? provider.url;
    this.fetcher = options.fetch ?? fetch;
  }

  async ask(state: JevState, questions: JevQuestions): Promise<JevResponse> {
    if (!this.apiKey) throw new Error(`${this.apiKeyEnv} is not configured`);
    const request = buildJevRequest(
      { apiKey: this.apiKey, model: this.model, baseUrl: this.baseUrl },
      state,
      questions,
    );
    const response = await this.fetcher(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body,
    });
    return parseJevResponse(response.status, response.ok, await response.text());
  }
}
