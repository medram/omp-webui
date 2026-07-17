"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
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
import { skillSchema } from "@/lib/schemas";
import type { Skill } from "@/types";
import { Plus, Puzzle, Trash2, ExternalLink, BookOpen, Package, FileCode, Globe } from "lucide-react";

const sourceIcons: Record<string, typeof Puzzle> = {
  builtin: BookOpen,
  npm: Package,
  local: FileCode,
  url: Globe,
};

const defaultSkill: Partial<Skill> = {
  enabled: true,
  source: "local",
  triggers: [],
};

export function SkillsSettingsView() {
  const skills = useSettingsStore((s) => s.skills);
  const addSkill = useSettingsStore((s) => s.addSkill);
  const updateSkill = useSettingsStore((s) => s.updateSkill);
  const removeSkill = useSettingsStore((s) => s.removeSkill);
  const toggleSkill = useSettingsStore((s) => s.toggleSkill);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Skill>>({ ...defaultSkill });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setForm({ ...defaultSkill });
    setErrors({});
    setEditingId(null);
  };

  const openEdit = (skill: Skill) => {
    setForm({ ...skill });
    setEditingId(skill.id);
    setDialogOpen(true);
  };

  const handleSave = () => {
    const result = skillSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        const field = err.path.join(".");
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    const data = result.data as Skill;
    if (editingId) {
      updateSkill(editingId, data);
    } else {
      addSkill({
        ...data,
        id: Math.random().toString(36).slice(2),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
    setDialogOpen(false);
    resetForm();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Skills</h2>
          <p className="text-sm text-muted-foreground">
            Manage agent skills, knowledge, and capabilities
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Skill
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Skill" : "Add Skill"}</DialogTitle>
              <DialogDescription>
                Define a skill the agent can use
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={form.name || ""}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="web-search, code-reviewer..."
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea
                  id="desc"
                  value={form.description || ""}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What this skill does..."
                  className="min-h-[60px]"
                />
              </div>

              <div className="space-y-2">
                <Label>Source</Label>
                <Select
                  value={form.source || "local"}
                  onValueChange={(v) => { if (v) setForm({ ...form, source: v as Skill["source"] }); }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="builtin">Built-in</SelectItem>
                    <SelectItem value="npm">npm Package</SelectItem>
                    <SelectItem value="local">Local File</SelectItem>
                    <SelectItem value="url">Remote URL</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {form.source !== "builtin" && (
                <div className="space-y-2">
                  <Label htmlFor="path">Path / URL</Label>
                  <Input
                    id="path"
                    value={form.path || ""}
                    onChange={(e) => setForm({ ...form, path: e.target.value })}
                    placeholder={form.source === "url" ? "https://..." : "./skills/my-skill.js"}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="triggers">Trigger Keywords</Label>
                <Input
                  id="triggers"
                  value={form.triggers?.join(", ") || ""}
                  onChange={(e) => setForm({ ...form, triggers: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
                  placeholder="search, find, lookup"
                />
                <p className="text-xs text-muted-foreground">
                  Comma-separated keywords that activate this skill
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="version">Version</Label>
                <Input
                  id="version"
                  value={form.version || ""}
                  onChange={(e) => setForm({ ...form, version: e.target.value })}
                  placeholder="1.0.0"
                />
              </div>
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
          {skills.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Puzzle className="h-12 w-12 mb-3 opacity-20" />
              <p className="text-sm">No skills configured yet</p>
              <p className="text-xs">Skills define the agent&apos;s capabilities and knowledge</p>
            </div>
          ) : (
            skills.map((skill) => {
              const SourceIcon = sourceIcons[skill.source || "local"] || FileCode;
              return (
                <Card key={skill.id} className={!skill.enabled ? "opacity-60" : ""}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                        <SourceIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{skill.name}</span>
                          <Badge variant="outline" className="text-[10px]">
                            {skill.source}
                          </Badge>
                          {skill.version && (
                            <span className="text-[10px] text-muted-foreground">v{skill.version}</span>
                          )}
                        </div>
                        {skill.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">{skill.description}</p>
                        )}
                        {skill.triggers && skill.triggers.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {skill.triggers.map((t) => (
                              <Badge key={t} variant="secondary" className="text-[10px]">
                                {t}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Switch
                        checked={skill.enabled}
                        onCheckedChange={() => toggleSkill(skill.id)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(skill)}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => removeSkill(skill.id)}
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