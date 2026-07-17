import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MCPConnector, Skill, LLMProvider, LLMModel, AppSettings, SidebarView, SettingsTab } from "@/types";

interface SettingsState {
  // Panels
  sidebarView: SidebarView;
  settingsTab: SettingsTab;
  setSidebarView: (view: SidebarView) => void;
  setSettingsTab: (tab: SettingsTab) => void;

  // App Settings
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;

  // MCP Connectors
  connectors: MCPConnector[];
  addConnector: (connector: MCPConnector) => void;
  updateConnector: (id: string, updates: Partial<MCPConnector>) => void;
  removeConnector: (id: string) => void;
  toggleConnector: (id: string) => void;

  // Skills
  skills: Skill[];
  addSkill: (skill: Skill) => void;
  updateSkill: (id: string, updates: Partial<Skill>) => void;
  removeSkill: (id: string) => void;
  toggleSkill: (id: string) => void;

  // Providers
  providers: LLMProvider[];
  addProvider: (provider: LLMProvider) => void;
  updateProvider: (id: string, updates: Partial<LLMProvider>) => void;
  removeProvider: (id: string) => void;
  toggleProvider: (id: string) => void;
  addModelToProvider: (providerId: string, model: LLMModel) => void;
  updateModel: (providerId: string, modelId: string, updates: Partial<LLMModel>) => void;
  removeModel: (providerId: string, modelId: string) => void;

  // Active provider/model
  activeProviderId: string;
  activeModelId: string;
  setActiveProvider: (id: string) => void;
  setActiveModel: (id: string) => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  fontSize: "md",
  sendOnEnter: true,
  autoScroll: true,
  enableCodeHighlighting: true,
  maxTokens: 4096,
  temperature: 0.7,
};

const DEFAULT_PROVIDERS: LLMProvider[] = [
  {
    id: "anthropic",
    name: "Anthropic",
    type: "anthropic",
    apiKey: "",
    baseUrl: "https://api.anthropic.com",
    enabled: true,
    models: [
      {
        id: "claude-sonnet-4-20250514",
        name: "Claude Sonnet 4",
        providerId: "anthropic",
        capabilities: ["text", "vision", "tool_use", "thinking", "streaming"],
        contextWindow: 200000,
        maxTokens: 8192,
        enabled: true,
      },
      {
        id: "claude-opus-4-20250514",
        name: "Claude Opus 4",
        providerId: "anthropic",
        capabilities: ["text", "vision", "tool_use", "thinking", "streaming"],
        contextWindow: 200000,
        maxTokens: 8192,
        enabled: true,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "openai",
    name: "OpenAI",
    type: "openai",
    apiKey: "",
    baseUrl: "https://api.openai.com/v1",
    enabled: true,
    models: [
      {
        id: "gpt-5.6-terra",
        name: "GPT-5.6 Terra",
        providerId: "openai",
        capabilities: ["text", "vision", "tool_use", "streaming"],
        contextWindow: 128000,
        maxTokens: 16384,
        enabled: true,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      // Panels
      sidebarView: "chat",
      settingsTab: "general",
      setSidebarView: (view) => set({ sidebarView: view }),
      setSettingsTab: (tab) => set({ settingsTab: tab }),

      // App Settings
      settings: DEFAULT_SETTINGS,
      updateSettings: (updates) =>
        set((state) => ({ settings: { ...state.settings, ...updates } })),

      // MCP Connectors
      connectors: [],
      addConnector: (connector) =>
        set((state) => ({
          connectors: [...state.connectors, connector],
        })),
      updateConnector: (id, updates) =>
        set((state) => ({
          connectors: state.connectors.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
          ),
        })),
      removeConnector: (id) =>
        set((state) => ({
          connectors: state.connectors.filter((c) => c.id !== id),
        })),
      toggleConnector: (id) =>
        set((state) => ({
          connectors: state.connectors.map((c) =>
            c.id === id ? { ...c, enabled: !c.enabled } : c
          ),
        })),

      // Skills
      skills: [],
      addSkill: (skill) =>
        set((state) => ({
          skills: [...state.skills, skill],
        })),
      updateSkill: (id, updates) =>
        set((state) => ({
          skills: state.skills.map((s) =>
            s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
          ),
        })),
      removeSkill: (id) =>
        set((state) => ({
          skills: state.skills.filter((s) => s.id !== id),
        })),
      toggleSkill: (id) =>
        set((state) => ({
          skills: state.skills.map((s) =>
            s.id === id ? { ...s, enabled: !s.enabled } : s
          ),
        })),

      // Providers
      providers: DEFAULT_PROVIDERS,
      addProvider: (provider) =>
        set((state) => ({
          providers: [...state.providers, provider],
        })),
      updateProvider: (id, updates) =>
        set((state) => ({
          providers: state.providers.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        })),
      removeProvider: (id) =>
        set((state) => ({
          providers: state.providers.filter((p) => p.id !== id),
          activeProviderId: state.activeProviderId === id ? state.providers[0]?.id ?? "" : state.activeProviderId,
        })),
      toggleProvider: (id) =>
        set((state) => ({
          providers: state.providers.map((p) =>
            p.id === id ? { ...p, enabled: !p.enabled } : p
          ),
        })),
      addModelToProvider: (providerId, model) =>
        set((state) => ({
          providers: state.providers.map((p) =>
            p.id === providerId ? { ...p, models: [...p.models, model] } : p
          ),
        })),
      updateModel: (providerId, modelId, updates) =>
        set((state) => ({
          providers: state.providers.map((p) =>
            p.id === providerId
              ? {
                  ...p,
                  models: p.models.map((m) =>
                    m.id === modelId ? { ...m, ...updates } : m
                  ),
                }
              : p
          ),
        })),
      removeModel: (providerId, modelId) =>
        set((state) => ({
          providers: state.providers.map((p) =>
            p.id === providerId
              ? { ...p, models: p.models.filter((m) => m.id !== modelId) }
              : p
          ),
        })),

      // Active provider/model
      activeProviderId: "anthropic",
      activeModelId: "claude-sonnet-4-20250514",
      setActiveProvider: (id) => set({ activeProviderId: id }),
      setActiveModel: (id) => set({ activeModelId: id }),
    }),
    {
      name: "omp-settings-store",
    }
  )
);