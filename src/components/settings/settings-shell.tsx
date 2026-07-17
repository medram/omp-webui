"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GeneralSettingsView } from "@/components/settings/general-settings-view";
import { MCPSettingsView } from "@/components/settings/mcp-settings-view";
import { SkillsSettingsView } from "@/components/settings/skills-settings-view";
import { ProvidersSettingsView } from "@/components/settings/providers-settings-view";
import { useSettingsStore } from "@/lib/stores/settings-store";
import type { SettingsTab } from "@/types";

const tabs: { id: SettingsTab; label: string }[] = [
  { id: "general", label: "General" },
  { id: "providers", label: "Providers" },
  { id: "mcp", label: "MCP" },
  { id: "skills", label: "Skills" },
  { id: "about", label: "About" },
];

export function SettingsShell() {
  const activeTab = useSettingsStore((s) => s.settingsTab);
  const setSettingsTab = useSettingsStore((s) => s.setSettingsTab);

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-border px-6 pt-4">
        <Tabs value={activeTab} onValueChange={(v) => setSettingsTab(v as SettingsTab)}>
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="flex-1 overflow-y-auto">
        <Tabs value={activeTab} onValueChange={(v) => setSettingsTab(v as SettingsTab)}>
          <TabsContent value="general" className="mt-0">
            <GeneralSettingsView />
          </TabsContent>
          <TabsContent value="providers" className="mt-0">
            <ProvidersSettingsView />
          </TabsContent>
          <TabsContent value="mcp" className="mt-0">
            <MCPSettingsView />
          </TabsContent>
          <TabsContent value="skills" className="mt-0">
            <SkillsSettingsView />
          </TabsContent>
          <TabsContent value="about" className="mt-0">
            <div className="p-6 space-y-4 max-w-2xl">
              <div>
                <h2 className="text-lg font-semibold">About OMP WebUI</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  A web-based interface for the Oh My Pi coding agent system.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Version</span>
                  <span className="font-mono">0.1.0</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Framework</span>
                  <span className="font-mono">Next.js 16 + shadcn/ui</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Agent</span>
                  <span className="font-mono">@oh-my-pi/pi-coding-agent</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                This UI connects to the pi-coding-agent runtime, providing chat management,
                MCP connector configuration, skills management, and LLM provider setup.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}