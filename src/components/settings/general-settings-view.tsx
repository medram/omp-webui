"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { useChatStore } from "@/lib/stores/chat-store";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Monitor, Sun, Moon, Trash2 } from "lucide-react";

export function GeneralSettingsView() {
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const conversations = useChatStore((s) => s.conversations);
  const clearConversations = useChatStore((s) => s.clearConversations);

  const themeOptions = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <div>
        <h2 className="text-lg font-semibold">General Settings</h2>
        <p className="text-sm text-muted-foreground">
          Configure your OMP WebUI preferences
        </p>
      </div>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Customize the look and feel</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Theme</Label>
              <p className="text-xs text-muted-foreground">Choose your preferred color scheme</p>
            </div>
            <Select
              value={settings.theme}
              onValueChange={(v) => { if (v) updateSettings({ theme: v as typeof settings.theme }); }}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {opt.label}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Font Size</Label>
              <p className="text-xs text-muted-foreground">Adjust message font size</p>
            </div>
            <Select
              value={settings.fontSize}
              onValueChange={(v) => { if (v) updateSettings({ fontSize: v as typeof settings.fontSize }); }}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sm">Small</SelectItem>
                <SelectItem value="md">Medium</SelectItem>
                <SelectItem value="lg">Large</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Behavior */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Behavior</CardTitle>
          <CardDescription>Control how the chat works</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Send on Enter</Label>
              <p className="text-xs text-muted-foreground">Use Shift+Enter for new line</p>
            </div>
            <Switch
              checked={settings.sendOnEnter}
              onCheckedChange={(v) => updateSettings({ sendOnEnter: v })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Auto-scroll</Label>
              <p className="text-xs text-muted-foreground">Automatically scroll to new messages</p>
            </div>
            <Switch
              checked={settings.autoScroll}
              onCheckedChange={(v) => updateSettings({ autoScroll: v })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Code Highlighting</Label>
              <p className="text-xs text-muted-foreground">Enable syntax highlighting in code blocks</p>
            </div>
            <Switch
              checked={settings.enableCodeHighlighting}
              onCheckedChange={(v) => updateSettings({ enableCodeHighlighting: v })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Model Defaults */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Model Defaults</CardTitle>
          <CardDescription>Default parameters for new conversations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Temperature</Label>
              <span className="text-sm font-mono text-muted-foreground">{settings.temperature.toFixed(1)}</span>
            </div>
            <Slider
              value={[settings.temperature]}
              onValueChange={([v]) => updateSettings({ temperature: v })}
              min={0}
              max={2}
              step={0.1}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>Precise</span>
              <span>Creative</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Max Tokens</Label>
              <span className="text-sm font-mono text-muted-foreground">{settings.maxTokens.toLocaleString()}</span>
            </div>
            <Slider
              value={[settings.maxTokens]}
              onValueChange={([v]) => updateSettings({ maxTokens: v })}
              min={256}
              max={128000}
              step={256}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Data */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            Data Management
          </CardTitle>
          <CardDescription>Manage your local data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Conversations</Label>
              <p className="text-xs text-muted-foreground">
                {conversations.length} conversation{conversations.length !== 1 ? "s" : ""} stored locally
              </p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={clearConversations}
              disabled={conversations.length === 0}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear All
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}