export type LlmConfig = {
  provider: string;
  baseUrl: string;
  model: string;
  apiKey?: string;
};

export const getLlmConfig = (env: {
  LLM_PROVIDER?: string;
  LLM_BASE_URL?: string;
  LLM_MODEL?: string;
  LLM_API_KEY?: string;
}): LlmConfig => ({
  provider: env.LLM_PROVIDER ?? "openai-compatible",
  baseUrl: env.LLM_BASE_URL ?? "https://api.openai.com/v1",
  model: env.LLM_MODEL ?? "gpt-4o-mini",
  apiKey: env.LLM_API_KEY
});

// Provider-specific behavior should be isolated behind this interface.
export interface LlmClient {
  generateText(prompt: string): Promise<string>;
}

export const createLlmClient = (_config: LlmConfig): LlmClient => ({
  async generateText(): Promise<string> {
    throw new Error("LLM client not implemented for MVP backend path");
  }
});
