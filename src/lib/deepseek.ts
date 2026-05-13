const DEEPSEEK_BASE_URL = "https://api.deepseek.com";
const DEFAULT_MODEL = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";
const DEFAULT_TIMEOUT_MS = Number(process.env.DEEPSEEK_TIMEOUT_MS ?? 25000);
const DEFAULT_MAX_RETRIES = Number(process.env.DEEPSEEK_MAX_RETRIES ?? 2);

interface DeepseekMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface DeepseekChatOptions {
  messages: DeepseekMessage[];
  temperature?: number;
  responseFormat?: { type: "json_object" };
  timeoutMs?: number;
  maxRetries?: number;
}

export async function deepseekChat(options: DeepseekChatOptions): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY 未配置");
  }

  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let lastError = "未知错误";

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: DEFAULT_MODEL,
          messages: options.messages,
          temperature: options.temperature ?? 0.7,
          response_format: options.responseFormat,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!response.ok) {
        const errorText = await response.text();
        lastError = `HTTP ${response.status} ${errorText}`;
        continue;
      }

      const json = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = json.choices?.[0]?.message?.content;
      if (!content) {
        lastError = "返回内容为空";
        continue;
      }
      return content;
    } catch (error) {
      clearTimeout(timer);
      if (error instanceof Error && error.name === "AbortError") {
        lastError = `请求超时（>${timeoutMs}ms）`;
      } else {
        lastError = error instanceof Error ? error.message : "未知网络错误";
      }
    }
  }

  throw new Error(`DeepSeek 请求失败（重试 ${maxRetries} 次后）: ${lastError}`);
}

