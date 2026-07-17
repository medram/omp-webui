"use client";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { FileText, Image, Code, Link, User, Bot, Loader2, AlertCircle } from "lucide-react";
import type { Message, Attachment } from "@/types";

const attachmentIcons = {
  file: FileText,
  image: Image,
  code: Code,
  url: Link,
};

function AttachmentPreview({ attachment }: { attachment: Attachment }) {
  const Icon = attachmentIcons[attachment.type] || FileText;

  if (attachment.type === "image" && (attachment.url || attachment.content)) {
    return (
      <div className="relative rounded-lg overflow-hidden border border-border max-w-60">
        <img
          src={attachment.url || `data:${attachment.mimeType};base64,${attachment.content}`}
          alt={attachment.name}
          className="max-h-32 object-cover"
        />
        <div className="text-xs text-muted-foreground px-2 py-1 truncate bg-muted/50">
          {attachment.name}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 max-w-60">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="text-xs truncate text-muted-foreground">{attachment.name}</span>
      {attachment.size && (
        <span className="text-xs text-muted-foreground/60 whitespace-nowrap">
          {attachment.size > 1024 * 1024
            ? `${(attachment.size / (1024 * 1024)).toFixed(1)} MB`
            : `${(attachment.size / 1024).toFixed(0)} KB`}
        </span>
      )}
    </div>
  );
}

function ToolCallBadge({ name, status }: { name: string; status: string }) {
  const statusConfig = {
    pending: { icon: Loader2, class: "text-muted-foreground" },
    running: { icon: Loader2, class: "text-blue-500 animate-spin" },
    completed: { icon: Loader2, class: "text-green-500" },
    error: { icon: AlertCircle, class: "text-destructive" },
  };
  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

  return (
    <Badge variant="outline" className={cn("gap-1 font-mono text-xs", config.class)}>
      <config.icon className="h-3 w-3" />
      {name}
    </Badge>
  );
}

function CodeBlock({ content }: { content: string }) {
  const langMatch = content.match(/^```(\w+)?\n([\s\S]*?)```$/);
  const language = langMatch?.[1] || "text";
  const code = langMatch?.[2] || content;

  return (
    <div className="relative rounded-lg border border-border bg-muted/50 overflow-hidden my-2">
      <div className="flex items-center justify-between px-4 py-1.5 bg-muted border-b border-border">
        <span className="text-xs font-mono text-muted-foreground">{language}</span>
        <button
          onClick={() => navigator.clipboard.writeText(code)}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Copy
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function RenderContent({ content }: { content: string }) {
  // Split by code blocks and regular text
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2">
      {parts.map((part, i) => {
        if (part.startsWith("```")) {
          return <CodeBlock key={i} content={part} />;
        }
        // Render text with basic markdown-like formatting
        const lines = part.split("\n");
        return (
          <div key={i} className="space-y-1">
            {lines.map((line, j) => {
              if (line.startsWith("### ")) {
                return (
                  <h3 key={j} className="text-base font-semibold mt-3 mb-1">
                    {line.slice(4)}
                  </h3>
                );
              }
              if (line.startsWith("## ")) {
                return (
                  <h2 key={j} className="text-lg font-semibold mt-4 mb-1">
                    {line.slice(3)}
                  </h2>
                );
              }
              if (line.startsWith("# ")) {
                return (
                  <h1 key={j} className="text-xl font-bold mt-4 mb-2">
                    {line.slice(2)}
                  </h1>
                );
              }
              if (line.startsWith("- ") || line.startsWith("* ")) {
                return (
                  <li key={j} className="text-sm ml-4 text-foreground/90">
                    {line.slice(2)}
                  </li>
                );
              }
              if (/^\d+\.\s/.test(line)) {
                return (
                  <li key={j} className="text-sm ml-4 list-decimal text-foreground/90">
                    {line.replace(/^\d+\.\s/, "")}
                  </li>
                );
              }
              if (line.trim() === "") {
                return <div key={j} className="h-2" />;
              }
              return (
                <p key={j} className="text-sm leading-relaxed text-foreground/90">
                  {line}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={cn(
        "flex gap-3 px-4 py-6",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {isAssistant && (
        <Avatar className="h-8 w-8 mt-0.5 shrink-0 border border-border">
          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
            <Bot className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}

      <div className={cn("max-w-[75%] space-y-2", isUser && "order-first")}>
        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.attachments.map((att) => (
              <AttachmentPreview key={att.id} attachment={att} />
            ))}
          </div>
        )}

        {/* Tool calls */}
        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {message.toolCalls.map((tc) => (
              <ToolCallBadge key={tc.id} name={tc.name} status={tc.status} />
            ))}
          </div>
        )}

        {/* Message bubble */}
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5",
            isUser
              ? "bg-primary text-primary-foreground rounded-br-md"
              : "bg-muted/50 border border-border rounded-bl-md"
          )}
        >
          {message.content ? (
            isUser ? (
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            ) : (
              <RenderContent content={message.content} />
            )
          ) : isStreaming ? (
            <div className="flex items-center gap-1.5 py-1">
              <span className="h-2 w-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="h-2 w-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="h-2 w-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          ) : null}
        </div>
      </div>

      {isUser && (
        <Avatar className="h-8 w-8 mt-0.5 shrink-0 border border-border">
          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}