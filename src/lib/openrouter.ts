import OpenAI from "openai";
import { env } from "@/lib/env";

// OpenAI-compatible client pointed at OpenRouter
const openrouter = new OpenAI({
  apiKey: env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": env.NEXT_PUBLIC_APP_URL,
    "X-Title": "SaaS Boilerplate",
  },
});

export async function analyzeImage(
  imageUrl: string,
  prompt: string
): Promise<string> {
  const response = await openrouter.chat.completions.create({
    model: env.OPENROUTER_MODEL,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: { url: imageUrl },
          },
          {
            type: "text",
            text: prompt,
          },
        ],
      },
    ],
    max_tokens: 1024,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from OpenRouter");
  }

  return content;
}
