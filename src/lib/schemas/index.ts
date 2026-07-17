import { z } from "zod";

// --- Chat Schemas ---
export const attachmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["file", "image", "code", "url"]),
  mimeType: z.string(),
  size: z.number().optional(),
  url: z.string().optional(),
  content: z.string().optional(),
  path: z.string().optional(),
});

export const messageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant", "system", "tool"]),
  content: z.string(),
  createdAt: z.string(),
  attachments: z.array(attachmentSchema).optional(),
  toolCalls: z.array(z.object({
    id: z.string(),
    name: z.string(),
    arguments: z.record(z.string(), z.unknown()),
    status: z.enum(["pending", "running", "completed", "error"]),
  })).optional(),
});

export const conversationSchema = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  modelId: z.string(),
  providerId: z.string(),
  messages: z.array(messageSchema),
  systemPrompt: z.string().optional(),
});

export const newConversationSchema = z.object({
  title: z.string().optional(),
  modelId: z.string().min(1, "Model is required"),
  providerId: z.string().min(1, "Provider is required"),
  systemPrompt: z.string().optional(),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty"),
  conversationId: z.string(),
  attachments: z.array(attachmentSchema).optional(),
});

// --- MCP Schemas ---
export const mcpConnectorSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  enabled: z.boolean().default(true),
  transport: z.enum(["stdio", "sse", "streamable-http"]),
  command: z.string().optional(),
  args: z.array(z.string()).optional(),
  url: z.string().url().optional().or(z.literal("")),
  env: z.record(z.string(), z.string()).optional(),
  description: z.string().optional(),
});

// --- Skills Schemas ---
export const skillSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  enabled: z.boolean().default(true),
  version: z.string().optional(),
  source: z.enum(["builtin", "npm", "local", "url"]).default("local"),
  path: z.string().optional(),
  triggers: z.array(z.string()).optional(),
});

// --- Provider Schemas ---
export const llmProviderSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  type: z.enum(["anthropic", "openai", "google", "azure", "custom"]),
  apiKey: z.string().optional(),
  baseUrl: z.string().url().optional().or(z.literal("")),
  enabled: z.boolean().default(true),
});

export const llmModelSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Model name is required"),
  providerId: z.string(),
  capabilities: z.array(z.enum(["text", "vision", "tool_use", "thinking", "streaming"])),
  contextWindow: z.number().min(1024),
  maxTokens: z.number().min(256),
  enabled: z.boolean().default(true),
});

// --- Settings Schemas ---
export const appSettingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  fontSize: z.enum(["sm", "md", "lg"]),
  sendOnEnter: z.boolean(),
  autoScroll: z.boolean(),
  enableCodeHighlighting: z.boolean(),
  maxTokens: z.number().min(256).max(128000),
  temperature: z.number().min(0).max(2),
});

export type NewConversationInput = z.infer<typeof newConversationSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type MCPConnectorInput = z.infer<typeof mcpConnectorSchema>;
export type SkillInput = z.infer<typeof skillSchema>;
export type LLMProviderInput = z.infer<typeof llmProviderSchema>;
export type AppSettingsInput = z.infer<typeof appSettingsSchema>;