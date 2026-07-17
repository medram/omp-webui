"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { ChatView } from "@/components/chat/chat-view";
import { SettingsShell } from "@/components/settings/settings-shell";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { Cable, Puzzle, MessageSquare } from "lucide-react";

export function AppShell() {
  const sidebarView = useSettingsStore((s) => s.sidebarView);

  const renderMain = () => {
    switch (sidebarView) {
      case "chat":
        return <ChatView />;
      case "mcp":
        return (
          <div className="flex flex-col h-full">
            <div className="border-b border-border px-6 py-3 flex items-center gap-2">
              <Cable className="h-5 w-5 text-muted-foreground" />
              <h2 className="font-semibold">MCP Connectors</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SettingsShell />
            </div>
          </div>
        );
      case "skills":
        return (
          <div className="flex flex-col h-full">
            <div className="border-b border-border px-6 py-3 flex items-center gap-2">
              <Puzzle className="h-5 w-5 text-muted-foreground" />
              <h2 className="font-semibold">Skills</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SettingsShell />
            </div>
          </div>
        );
      case "settings":
        return <SettingsShell />;
      default:
        return <ChatView />;
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0">
        {renderMain()}
      </main>
    </div>
  );
}