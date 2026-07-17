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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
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
import { mcpConnectorSchema } from "@/lib/schemas";
import type { MCPConnector, MCPTransportType } from "@/types";
import {
  Plus,
  Cable,
  Power,
  PowerOff,
  Trash2,
  Terminal,
  Globe,
  Server,
  ExternalLink,
} from "lucide-react";

const transportIcons: Record<MCPTransportType, typeof Terminal> = {
  stdio: Terminal,
  sse: Globe,
  "streamable-http": Server,
};

const defaultConnector: Partial<MCPConnector> = {
  enabled: true,
  transport: "stdio",
  args: [],
};

export function MCPSettingsView() {
  const connectors = useSettingsStore((s) => s.connectors);
  const addConnector = useSettingsStore((s) => s.addConnector);
  const updateConnector = useSettingsStore((s) => s.updateConnector);
  const removeConnector = useSettingsStore((s) => s.removeConnector);
  const toggleConnector = useSettingsStore((s) => s.toggleConnector);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<MCPConnector>>({ ...defaultConnector });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setForm({ ...defaultConnector });
    setErrors({});
    setEditingId(null);
  };

  const openEdit = (connector: MCPConnector) => {
    setForm({ ...connector });
    setEditingId(connector.id);
    setDialogOpen(true);
  };

  const handleSave = () => {
    const result = mcpConnectorSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        const field = err.path.join(".");
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    const data = result.data as MCPConnector;
    if (editingId) {
      updateConnector(editingId, data);
    } else {
      addConnector({ ...data, id: Math.random().toString(36).slice(2), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    setDialogOpen(false);
    resetForm();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">MCP Connectors</h2>
          <p className="text-sm text-muted-foreground">
            Manage MCP (Model Context Protocol) servers and connectors
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Connector
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Connector" : "Add MCP Connector"}</DialogTitle>
              <DialogDescription>
                Configure an MCP server connection
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={form.name || ""}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="My Database MCP"
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Input
                  id="desc"
                  value={form.description || ""}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Connects to PostgreSQL..."
                />
              </div>

              <div className="space-y-2">
                <Label>Transport</Label>
                <Select
                  value={form.transport || "stdio"}
                  onValueChange={(v) => { if (v) setForm({ ...form, transport: v as MCPTransportType }); }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stdio">
                      <span className="flex items-center gap-2">
                        <Terminal className="h-4 w-4" /> stdio (Command)
                      </span>
                    </SelectItem>
                    <SelectItem value="sse">
                      <span className="flex items-center gap-2">
                        <Globe className="h-4 w-4" /> SSE (Server-Sent Events)
                      </span>
                    </SelectItem>
                    <SelectItem value="streamable-http">
                      <span className="flex items-center gap-2">
                        <Server className="h-4 w-4" /> Streamable HTTP
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {form.transport === "stdio" ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="cmd">Command *</Label>
                    <Input
                      id="cmd"
                      value={form.command || ""}
                      onChange={(e) => setForm({ ...form, command: e.target.value })}
                      placeholder="npx, uvx, docker..."
                    />
                    {errors.command && <p className="text-xs text-destructive">{errors.command}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="args">Arguments</Label>
                    <Input
                      id="args"
                      value={form.args?.join(" ") || ""}
                      onChange={(e) => setForm({ ...form, args: e.target.value.split(" ").filter(Boolean) })}
                      placeholder="--arg1 value1 --arg2 value2"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="url">URL *</Label>
                  <Input
                    id="url"
                    value={form.url || ""}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                    placeholder="https://mcp.example.com/sse"
                  />
                  {errors.url && <p className="text-xs text-destructive">{errors.url}</p>}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancel</Button>
              <Button onClick={handleSave}>{editingId ? "Update" : "Add"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <ScrollArea className="h-[calc(100vh-220px)]">
        <div className="space-y-3">
          {connectors.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Cable className="h-12 w-12 mb-3 opacity-20" />
              <p className="text-sm">No MCP connectors configured yet</p>
              <p className="text-xs">Click &quot;Add Connector&quot; to get started</p>
            </div>
          ) : (
            connectors.map((connector) => {
              const TransportIcon = transportIcons[connector.transport];
              return (
                <Card key={connector.id} className={!connector.enabled ? "opacity-60" : ""}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                        <TransportIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{connector.name}</span>
                          <Badge variant="outline" className="text-[10px]">
                            {connector.transport}
                          </Badge>
                          {connector.enabled ? (
                            <Badge variant="default" className="text-[10px] bg-green-500/10 text-green-600 border-green-500/20">
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px] text-muted-foreground">
                              Disabled
                            </Badge>
                          )}
                        </div>
                        {connector.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">{connector.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          {connector.command && (
                            <code className="text-[10px] text-muted-foreground bg-muted px-1 py-0.5 rounded">
                              {connector.command} {connector.args?.join(" ")}
                            </code>
                          )}
                          {connector.url && (
                            <code className="text-[10px] text-muted-foreground bg-muted px-1 py-0.5 rounded flex items-center gap-1">
                              <ExternalLink className="h-3 w-3" />
                              {connector.url}
                            </code>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Switch
                        checked={connector.enabled}
                        onCheckedChange={() => toggleConnector(connector.id)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(connector)}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => removeConnector(connector.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}