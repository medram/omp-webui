"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { useChatStore } from "@/lib/stores/chat-store";
import {
  MessageSquare,
  Puzzle,
  Cable,
  Settings,
  Plus,
  PanelLeftClose,
  PanelLeft,
  Trash2,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import type { SidebarView } from "@/types";

const navItems: { id: SidebarView; label: string; icon: typeof MessageSquare }[] = [
  { id: "chat", label: "Chats", icon: MessageSquare },
  { id: "mcp", label: "MCP Connectors", icon: Cable },
  { id: "skills", label: "Skills", icon: Puzzle },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarView = useSettingsStore((s) => s.sidebarView);
  const setSidebarView = useSettingsStore((s) => s.setSidebarView);
  const conversations = useChatStore((s) => s.conversations);
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const createConversation = useChatStore((s) => s.createConversation);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const deleteConversation = useChatStore((s) => s.deleteConversation);
  const renameConversation = useChatStore((s) => s.renameConversation);
  const activeProviderId = useSettingsStore((s) => s.activeProviderId);
  const activeModelId = useSettingsStore((s) => s.activeModelId);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  const handleNewChat = () => {
    createConversation(activeModelId, activeProviderId);
    if (collapsed) setCollapsed(false);
  };

  const handleRename = (id: string) => {
    if (editTitle.trim()) {
      renameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <div
      className={cn(
        "flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-all duration-200",
        collapsed ? "w-14" : "w-64"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-3 h-14">
        {!collapsed && (
          <span className="font-semibold text-sm text-sidebar-foreground">OMP WebUI</span>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </Button>
      </div>

      <Separator />

      {/* Navigation */}
      <div className="flex flex-col gap-1 p-2">
        {navItems.map((item) => (
          <Button
            key={item.id}
            variant={sidebarView === item.id ? "secondary" : "ghost"}
            size="sm"
            className={cn(
              "justify-start gap-2 h-9",
              collapsed && "justify-center px-2"
            )}
            onClick={() => setSidebarView(item.id)}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="text-sm">{item.label}</span>}
          </Button>
        ))}
      </div>

      <Separator />

      {/* Chat list (only when chat view is active) */}
      {sidebarView === "chat" && !collapsed && (
        <>
          <div className="p-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2 h-9"
              onClick={handleNewChat}
            >
              <Plus className="h-4 w-4" />
              <span>New Chat</span>
            </Button>
          </div>
          <ScrollArea className="flex-1 px-2">
            <div className="flex flex-col gap-1">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={cn(
                    "group flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm cursor-pointer",
                    "hover:bg-sidebar-accent transition-colors",
                    activeConversationId === conv.id && "bg-sidebar-accent"
                  )}
                  onClick={() => setActiveConversation(conv.id)}
                >
                  {editingId === conv.id ? (
                    <div className="flex items-center gap-1 flex-1">
                      <input
                        ref={editInputRef}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleRename(conv.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="flex-1 text-xs bg-background rounded px-1 py-0.5 border border-input outline-none"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        onClick={(e) => { e.stopPropagation(); handleRename(conv.id); }}
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        onClick={(e) => { e.stopPropagation(); setEditingId(null); }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-sidebar-foreground/60" />
                      <span className="flex-1 truncate text-sidebar-foreground/80">
                        {conv.title}
                      </span>
                      <div className="hidden group-hover:flex items-center gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingId(conv.id);
                            setEditTitle(conv.title);
                          }}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteConversation(conv.id);
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
              {conversations.length === 0 && (
                <p className="text-xs text-sidebar-foreground/40 px-2 py-4 text-center">
                  No conversations yet
                </p>
              )}
            </div>
          </ScrollArea>
        </>
      )}

      {/* Bottom: theme toggle */}
      <div className="mt-auto p-2 border-t border-sidebar-border">
        <div className={cn("flex", collapsed ? "justify-center" : "justify-end")}>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}