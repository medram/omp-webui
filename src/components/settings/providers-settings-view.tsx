"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { llmProviderSchema, llmModelSchema } from "@/lib/schemas";
import type { LLMProvider, LLMModel, ProviderType } from "@/types";
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  Cpu,
  Database,
  Gauge,
  Braces,
} from "lucide-react";

const providerLogos: Record<ProviderType, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
  azure: "Azure",
  custom: "Custom",
};

const defaultProvider: Partial<LLMProvider> = {
  enabled: true,
  models: [],
};

export function ProvidersSettingsView() {
  const providers = useSettingsStore((s) => s.providers);
  const addProvider = useSettingsStore((s) => s.addProvider);
  const updateProvider = useSettingsStore((s) => s.updateProvider);
  const removeProvider = useSettingsStore((s) => s.removeProvider);
  const toggleProvider = useSettingsStore((s) => s.toggleProvider);
  const addModelToProvider = useSettingsStore((s) => s.addModelToProvider);
  const removeModel = useSettingsStore((s) => s.removeModel);

  const [providerDialogOpen, setProviderDialogOpen] = useState(false);
  const [modelDialogOpen, setModelDialogOpen] = useState(false);
  const [modelParentProvider, setModelParentProvider] = useState<string>("");
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});

  const [pForm, setPForm] = useState<Partial<LLMProvider>>({ ...defaultProvider });
  const [pErrors, setPErrors] = useState<Record<string, string>>({});

  const [mForm, setMForm] = useState<Partial<LLMModel>>({ capabilities: [], enabled: true });
  const [mErrors, setMErrors] = useState<Record<string, string>>({});

  const resetPForm = () => {
    setPForm({ ...defaultProvider });
    setPErrors({});
  };

  const resetMForm = () => {
    setMForm({ capabilities: [], enabled: true });
    setMErrors({});
  };

  const handleSaveProvider = () => {
    const result = llmProviderSchema.safeParse(pForm);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        const field = err.path.join(".");
        fieldErrors[field] = err.message;
      });
      setPErrors(fieldErrors);
      return;
    }

    const data = result.data;
    addProvider({
      ...data,
      models: [],
      id: data.name?.toLowerCase().replace(/\s+/g, "-") || Math.random().toString(36).slice(2),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setProviderDialogOpen(false);
    resetPForm();
  };

  const handleAddModel = () => {
    const data = { ...mForm, providerId: modelParentProvider };
    const result = llmModelSchema.safeParse(data);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        const field = err.path.join(".");
        fieldErrors[field] = err.message;
      });
      setMErrors(fieldErrors);
      return;
    }

    addModelToProvider(modelParentProvider, {
      ...data,
      id: data.name?.toLowerCase().replace(/[^a-z0-9-]/g, "-") || Math.random().toString(36).slice(2),
    } as LLMModel);
    setModelDialogOpen(false);
    resetMForm();
  };

  const toggleCapability = (cap: string) => {
    setMForm((prev) => {
      const caps = prev.capabilities || [];
      return {
        ...prev,
        capabilities: caps.includes(cap as LLMModel["capabilities"][number])
          ? caps.filter((c) => c !== cap)
          : [...caps, cap as LLMModel["capabilities"][number]],
      };
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">LLM Providers</h2>
          <p className="text-sm text-muted-foreground">
            Configure AI providers and models
          </p>
        </div>
        <Dialog open={providerDialogOpen} onOpenChange={(open) => { setProviderDialogOpen(open); if (!open) resetPForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Provider
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[450px]">
            <DialogHeader>
              <DialogTitle>Add LLM Provider</DialogTitle>
              <DialogDescription>
                Configure a new AI model provider
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="pname">Provider Name</Label>
                <Input
                  id="pname"
                  value={pForm.name || ""}
                  onChange={(e) => setPForm({ ...pForm, name: e.target.value })}
                  placeholder="My Provider"
                />
                {pErrors.name && <p className="text-xs text-destructive">{pErrors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={pForm.type || "custom"}
                  onValueChange={(v) => { if (v) setPForm({ ...pForm, type: v as ProviderType }); }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="anthropic">Anthropic</SelectItem>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="google">Google AI</SelectItem>
                    <SelectItem value="azure">Azure OpenAI</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="key">API Key</Label>
                <div className="relative">
                  <Input
                    id="key"
                    type={showKey["new"] ? "text" : "password"}
                    value={pForm.apiKey || ""}
                    onChange={(e) => setPForm({ ...pForm, apiKey: e.target.value })}
                    placeholder="sk-..."
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                    onClick={() => setShowKey((prev) => ({ ...prev, "new": !prev["new"] }))}
                  >
                    {showKey["new"] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="url">Base URL</Label>
                <Input
                  id="url"
                  value={pForm.baseUrl || ""}
                  onChange={(e) => setPForm({ ...pForm, baseUrl: e.target.value })}
                  placeholder="https://api.anthropic.com"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => { setProviderDialogOpen(false); resetPForm(); }}>Cancel</Button>
              <Button onClick={handleSaveProvider}>Add</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <ScrollArea className="h-[calc(100vh-220px)]">
        <div className="space-y-4">
          {providers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Cpu className="h-12 w-12 mb-3 opacity-20" />
              <p className="text-sm">No providers configured</p>
              <p className="text-xs">Add an LLM provider to start using AI models</p>
            </div>
          ) : (
            providers.map((provider) => (
              <Card key={provider.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                        <Cpu className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base flex items-center gap-2">
                          {provider.name}
                          <Badge variant="outline" className="text-[10px]">
                            {providerLogos[provider.type]}
                          </Badge>
                        </CardTitle>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={provider.enabled}
                        onCheckedChange={() => toggleProvider(provider.id)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => removeProvider(provider.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-[52px]">
                    {provider.apiKey && (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">Key:</span>
                        <code className="text-[10px] bg-muted px-1 py-0.5 rounded">
                          {showKey[provider.id]
                            ? provider.apiKey.slice(0, 20) + "..."
                            : provider.apiKey.slice(0, 8) + "..." + provider.apiKey.slice(-4)}
                        </code>
                        <button
                          onClick={() => setShowKey((prev) => ({ ...prev, [provider.id]: !prev[provider.id] }))}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {showKey[provider.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </button>
                      </div>
                    )}
                    {provider.baseUrl && (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">URL:</span>
                        <code className="text-[10px] bg-muted px-1 py-0.5 rounded">{provider.baseUrl}</code>
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Models ({provider.models.length})
                    </h4>
                    <Dialog open={modelDialogOpen && modelParentProvider === provider.id}
                      onOpenChange={(open) => {
                        setModelDialogOpen(open);
                        setModelParentProvider(provider.id);
                        if (!open) resetMForm();
                      }}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 text-xs">
                          <Plus className="h-3 w-3 mr-1" />
                          Add Model
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[450px]">
                        <DialogHeader>
                          <DialogTitle>Add Model to {provider.name}</DialogTitle>
                          <DialogDescription>Configure a new model</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="mname">Model Name</Label>
                            <Input
                              id="mname"
                              value={mForm.name || ""}
                              onChange={(e) => setMForm({ ...mForm, name: e.target.value })}
                              placeholder="claude-sonnet-4-20250514"
                            />
                            {mErrors.name && <p className="text-xs text-destructive">{mErrors.name}</p>}
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="ctx">Context Window</Label>
                              <Input
                                id="ctx"
                                type="number"
                                value={mForm.contextWindow || 4096}
                                onChange={(e) => setMForm({ ...mForm, contextWindow: parseInt(e.target.value) })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="mt">Max Tokens</Label>
                              <Input
                                id="mt"
                                type="number"
                                value={mForm.maxTokens || 4096}
                                onChange={(e) => setMForm({ ...mForm, maxTokens: parseInt(e.target.value) })}
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Capabilities</Label>
                            <div className="flex flex-wrap gap-2">
                              {["text", "vision", "tool_use", "thinking", "streaming"].map((cap) => (
                                <Badge
                                  key={cap}
                                  variant={(mForm.capabilities || []).includes(cap as any) ? "default" : "outline"}
                                  className="cursor-pointer text-xs"
                                  onClick={() => toggleCapability(cap)}
                                >
                                  {cap}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => { setModelDialogOpen(false); resetMForm(); }}>Cancel</Button>
                          <Button onClick={handleAddModel}>Add Model</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <div className="space-y-2">
                    {provider.models.map((model) => (
                      <div key={model.id} className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2 border border-border">
                        <div className="flex items-center gap-3">
                          <Braces className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <span className="text-sm font-medium">{model.name}</span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                <Database className="h-3 w-3" />
                                {model.contextWindow.toLocaleString()} ctx
                              </span>
                              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                <Gauge className="h-3 w-3" />
                                {model.maxTokens.toLocaleString()} max
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            {model.capabilities.map((cap) => (
                              <Badge key={cap} variant="outline" className="text-[9px] px-1 py-0">
                                {cap}
                              </Badge>
                            ))}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => removeModel(provider.id, model.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {provider.models.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-2">No models configured</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}