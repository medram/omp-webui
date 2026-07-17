// ============================================================
// Core Types for OMP WebUI
// ============================================================

// --- Chat / Conversation ---
export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  modelId: string;
  providerId: string;
  messages: Message[];
  systemPrompt?: string;
  metadata?: Record<string, unknown>;
}

export type MessageRole = "user" | "assistant" | "system" | "tool";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  attachments?: Attachment[];
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
  metadata?: Record<string, unknown>;
}

export interface Attachment {
  id: string;
  name: string;
  type: "file" | "image" | "code" | "url";
  mimeType: string;
  size?: number;
  url?: string;
  content?: string;
  path?: string;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  status: "pending" | "running" | "completed" | "error";
  result?: ToolResult;
}

export interface ToolResult {
  toolCallId: string;
  output: string;
  error?: string;
  duration?: number;
}

// --- MCP / Connectors ---
export type MCPTransportType = "stdio" | "sse" | "streamable-http";

export interface MCPConnector {
  id: string;
  name: string;
  enabled: boolean;
  transport: MCPTransportType;
  command?: string;
  args?: string[];
  url?: string;
  env?: Record<string, string>;
  description?: string;
  tools?: string[];
  resources?: string[];
  createdAt: string;
  updatedAt: string;
}

// --- Skills ---
export interface Skill {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  version?: string;
  source?: "builtin" | "npm" | "local" | "url";
  path?: string;
  triggers?: string[];
  createdAt: string;
  updatedAt: string;
}

// --- Providers / Models ---
export type ProviderType = "anthropic" | "openai" | "google" | "azure" | "custom";

export interface LLMProvider {
  id: string;
  name: string;
  type: ProviderType;
  apiKey?: string;
  baseUrl?: string;
  enabled: boolean;
  models: LLMModel[];
  createdAt: string;
  updatedAt: string;
}

export interface LLMModel {
  id: string;
  name: string;
  providerId: string;
  capabilities: ("text" | "vision" | "tool_use" | "thinking" | "streaming")[];
  contextWindow: number;
  maxTokens: number;
  enabled: boolean;
}

// --- Settings ---
export interface AppSettings {
  theme: "light" | "dark" | "system";
  fontSize: "sm" | "md" | "lg";
  sendOnEnter: boolean;
  autoScroll: boolean;
  enableCodeHighlighting: boolean;
  maxTokens: number;
  temperature: number;
}

// --- UI State ---
export type SidebarView = "chat" | "mcp" | "skills" | "settings";
export type SettingsTab = "general" | "providers" | "mcp" | "skills" | "about";