"use client";

import { useState, useRef, useEffect } from "react";
import { ChatMessage } from "@/components/chat/chat-message";
import { ChatInput } from "@/components/chat/chat-input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useChatStore } from "@/lib/stores/chat-store";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  MessageSquare,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import type { Attachment, Message } from "@/types";

export function ChatView() {
  const conversations = useChatStore((s) => s.conversations);
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const createConversation = useChatStore((s) => s.createConversation);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const addMessage = useChatStore((s) => s.addMessage);
  const appendToMessage = useChatStore((s) => s.appendToMessage);
  const setIsStreaming = useChatStore((s) => s.setIsStreaming);
  const isStreaming = useChatStore((s) => s.isStreaming);

  const activeProviderId = useSettingsStore((s) => s.activeProviderId);
  const activeModelId = useSettingsStore((s) => s.activeModelId);
  const providers = useSettingsStore((s) => s.providers);
  const setActiveModel = useSettingsStore((s) => s.setActiveModel);
  const setActiveProvider = useSettingsStore((s) => s.setActiveProvider);

  const [autoScroll, setAutoScroll] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeConversation = conversations.find((c) => c.id === activeConversationId);

  // Auto-scroll
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      const el = scrollRef.current;
      el.scrollTop = el.scrollHeight;
    }
  }, [activeConversation?.messages, autoScroll]);

  const handleSend = async (content: string, attachments: Attachment[]) => {
    let convId = activeConversationId;

    // Create conversation if none active
    if (!convId) {
      convId = createConversation(activeModelId, activeProviderId);
    }

    const userMessage: Message = {
      id: Math.random().toString(36).slice(2),
      role: "user",
      content,
      createdAt: new Date().toISOString(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };
    addMessage(convId, userMessage);

    // Simulate assistant response
    setIsStreaming(true);
    const assistantId = Math.random().toString(36).slice(2);
    const assistantMessage: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };
    addMessage(convId, assistantMessage);

    // Simulate streaming response
    const responses = [
      "I understand your request. Let me work through this step by step.\n\n",
      "## Analysis\n\nBased on what you've described, here's what I'm thinking:\n\n",
      "1. **First**, we need to consider the core requirements\n2. **Second**, let's evaluate the trade-offs\n3. **Third**, implement the optimal solution\n\n",
      "```typescript\nfunction example() {\n  const result = await processData(input);\n  return result;\n}\n```\n\n",
      "Would you like me to elaborate on any of these points or proceed with implementation?",
    ];

    for (const chunk of responses) {
      await new Promise((r) => setTimeout(r, 200));
      appendToMessage(convId, assistantId, chunk);
    }
    setIsStreaming(false);
  };

  const handleNewChat = () => {
    const id = createConversation(activeModelId, activeProviderId);
    setActiveConversation(id);
  };

  // Get available models for current provider
  const currentProvider = providers.find((p) => p.id === activeProviderId);
  const availableModels = currentProvider?.models || [];

  // Empty state
  if (!activeConversation) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-md text-center space-y-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Welcome to OMP WebUI</h2>
              <p className="text-muted-foreground mt-2">
                Start a new conversation with your AI agent. It has access to tools, MCP connectors, and skills.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Select
                value={activeProviderId}
                onValueChange={(val) => {
                  if (!val) return;
                  setActiveProvider(val);
                  const prov = providers.find((p) => p.id === val);
                  if (prov?.models[0]) setActiveModel(prov.models[0].id);
                }}
                disabled={providers.length === 0}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers
                    .filter((p) => p.enabled)
                    .map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              <Select
                value={activeModelId}
                onValueChange={(val) => { if (val) setActiveModel(val); }}
                disabled={availableModels.length === 0}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {availableModels
                    .filter((m) => m.enabled)
                    .map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleNewChat} size="lg" className="rounded-xl">
              <MessageSquare className="h-4 w-4 mr-2" />
              New Conversation
            </Button>
          </div>
        </div>
        <ChatInput onSend={handleSend} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background/95 backdrop-blur supports-backdrop-blur:bg-background/60">
        <div className="flex items-center gap-3">
          <div>
            <h3 className="text-sm font-medium truncate max-w-md">
              {activeConversation.title}
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                {currentProvider?.name || "Unknown"}
              </Badge>
              <span className="text-[10px] text-muted-foreground">
                {availableModels.find((m) => m.id === activeModelId)?.name || activeModelId}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={activeProviderId}
            onValueChange={(val) => {
              if (!val) return;
              setActiveProvider(val);
              const prov = providers.find((p) => p.id === val);
              if (prov?.models[0]) setActiveModel(prov.models[0].id);
            }}
          >
            <SelectTrigger className="h-8 w-[130px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {providers
                .filter((p) => p.enabled)
                .map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
        onScroll={(e) => {
          const el = e.currentTarget;
          const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
          setAutoScroll(atBottom);
        }}
      >
        <div className="max-w-3xl mx-auto">
          {activeConversation.messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              isStreaming={isStreaming && msg.id === activeConversation.messages[activeConversation.messages.length - 1]?.id && msg.role === "assistant"}
            />
          ))}

          {/* Auto-scroll indicator */}
          {!autoScroll && activeConversation.messages.length > 0 && (
            <div className="sticky bottom-0 flex justify-center pb-2">
              <Button
                variant="secondary"
                size="sm"
                className="rounded-full h-8 shadow-md text-xs"
                onClick={() => {
                  setAutoScroll(true);
                  if (scrollRef.current) {
                    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                  }
                }}
              >
                <ChevronDown className="h-3 w-3 mr-1" />
                Scroll to bottom
              </Button>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isStreaming} />
    </div>
  );
}