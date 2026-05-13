'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { Component, Search, Plus, Star, Copy, X, Eye, Trash2, Code as Code2, Filter, Tag, Variable } from 'lucide-react';

const categories = [
  { value: 'all', label: 'All' },
  { value: 'button', label: 'Buttons' },
  { value: 'modal', label: 'Modals' },
  { value: 'dashboard', label: 'Dashboards' },
  { value: 'form', label: 'Forms' },
  { value: 'animation', label: 'Animations' },
  { value: 'layout', label: 'Layouts' },
  { value: 'general', label: 'General' },
];

const categoryColor = (cat: string) => {
  const colors: Record<string, string> = {
    button: 'bg-blue-500/10 text-blue-400',
    modal: 'bg-amber-500/10 text-amber-400',
    dashboard: 'bg-emerald-500/10 text-emerald-400',
    form: 'bg-rose-500/10 text-rose-400',
    animation: 'bg-cyan-500/10 text-cyan-400',
    layout: 'bg-teal-500/10 text-teal-400',
    general: 'bg-gray-500/10 text-gray-400',
  };
  return colors[cat] || colors.general;
};

interface ComponentItem {
  id: string;
  name: string;
  description: string;
  code: string;
  language: string;
  framework: string;
  category: string;
  tags: string[];
  props_schema: any[];
  dependencies: string[];
  is_favorite: boolean;
  usage_count: number;
  version: number;
  created_at: string;
  updated_at: string;
}

export function ComponentsPage() {
  const { user } = useAuth();
  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedComponent, setSelectedComponent] = useState<ComponentItem | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'usage'>('updated');

  // Create form state
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newLanguage, setNewLanguage] = useState('tsx');
  const [newFramework, setNewFramework] = useState('react');
  const [newCategory, setNewCategory] = useState('general');
  const [newTags, setNewTags] = useState('');

  useEffect(() => {
    if (user) loadComponents();
  }, [user, category, sortBy]);

  const loadComponents = async () => {
    if (!user) return;
    setLoading(true);
    try {
      let query = supabase
        .from('components')
        .select('*')
        .eq('user_id', user.id)
        .order(
          sortBy === 'updated' ? 'updated_at' : sortBy === 'created' ? 'created_at' : 'usage_count',
          { ascending: false }
        );

      if (category !== 'all') {
        query = query.eq('category', category);
      }

      const { data, error } = await query;
      if (!error && data) {
        setComponents(data as ComponentItem[]);
      }
    } catch (err) {
      console.error('Failed to load components', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredComponents = components.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      c.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  // Stats
  const totalComponents = components.length;
  const totalFavorites = components.filter((c) => c.is_favorite).length;
  const totalUsage = components.reduce((sum, c) => sum + c.usage_count, 0);
  const uniqueCategories = new Set(components.map((c) => c.category)).size;

  const createComponent = async () => {
    if (!user || !newName.trim() || !newCode.trim()) return;
    const tags = newTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const { error } = await supabase.from('components').insert({
      user_id: user.id,
      name: newName,
      description: newDescription,
      code: newCode,
      language: newLanguage,
      framework: newFramework,
      category: newCategory,
      tags,
    });
    if (!error) {
      setShowCreate(false);
      setNewName('');
      setNewDescription('');
      setNewCode('');
      setNewLanguage('tsx');
      setNewFramework('react');
      setNewCategory('general');
      setNewTags('');
      loadComponents();
    }
  };

  const toggleFavorite = async (component: ComponentItem) => {
    await supabase
      .from('components')
      .update({ is_favorite: !component.is_favorite })
      .eq('id', component.id);
    loadComponents();
  };

  const deleteComponent = async (id: string) => {
    await supabase.from('components').delete().eq('id', id);
    if (selectedComponent?.id === id) setSelectedComponent(null);
    loadComponents();
  };

  const copyCode = (component: ComponentItem) => {
    navigator.clipboard.writeText(component.code);
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Components Vault</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {components.length} components in your collection
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Component
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
              <Component className="h-4 w-4 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalComponents}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
              <Star className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalFavorites}</p>
              <p className="text-xs text-muted-foreground">Favorites</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10">
              <Code2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalUsage}</p>
              <p className="text-xs text-muted-foreground">Total Uses</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/10">
              <Filter className="h-4 w-4 text-rose-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{uniqueCategories}</p>
              <p className="text-xs text-muted-foreground">Categories</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search components by name, description, or tags..."
            className="flex h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
            showFilters
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border text-muted-foreground hover:bg-accent hover:text-foreground'
          )}
        >
          <Filter className="h-4 w-4" />
          Filters
        </button>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="flex h-10 rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="updated">Recently updated</option>
          <option value="created">Recently created</option>
          <option value="usage">Most used</option>
        </select>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
              category === cat.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Content area - list/detail split */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Component list */}
        <div className="lg:col-span-2 space-y-2">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : filteredComponents.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-muted-foreground">
              <Component className="h-10 w-10 mb-3 opacity-40" />
              <p className="text-sm font-medium">No components found</p>
              <p className="text-xs mt-1">Create your first component or adjust your filters</p>
            </div>
          ) : (
            filteredComponents.map((comp) => (
              <button
                key={comp.id}
                onClick={() => setSelectedComponent(comp)}
                className={cn(
                  'w-full text-left rounded-xl border bg-card p-4 transition-all hover:shadow-md',
                  selectedComponent?.id === comp.id
                    ? 'border-primary glow-sm'
                    : 'border-border hover:border-primary/30'
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-sm font-semibold truncate">{comp.name}</h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(comp);
                      }}
                      className="p-1 rounded hover:bg-accent transition-colors"
                    >
                      <Star
                        className={cn(
                          'h-3.5 w-3.5',
                          comp.is_favorite
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-muted-foreground'
                        )}
                      />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        copyCode(comp);
                      }}
                      className="p-1 rounded hover:bg-accent transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                  {comp.description || 'No description'}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-medium',
                      categoryColor(comp.category)
                    )}
                  >
                    {comp.category}
                  </span>
                  {comp.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                  {comp.tags.length > 2 && (
                    <span className="text-[10px] text-muted-foreground">
                      +{comp.tags.length - 2}
                    </span>
                  )}
                  <span className="ml-auto text-[10px] text-muted-foreground">
                    v{comp.version} &middot; {comp.usage_count} uses
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-3">
          {selectedComponent ? (
            <div className="rounded-xl border border-border bg-card animate-slide-in-right">
              {/* Detail header */}
              <div className="border-b border-border px-5 py-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">{selectedComponent.name}</h2>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-medium',
                          categoryColor(selectedComponent.category)
                        )}
                      >
                        {selectedComponent.category}
                      </span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {selectedComponent.language}
                      </span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {selectedComponent.framework}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        v{selectedComponent.version}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => copyCode(selectedComponent)}
                      className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                    <button
                      onClick={() => deleteComponent(selectedComponent.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Detail content */}
              <div className="p-5">
                {/* Description */}
                {selectedComponent.description && (
                  <p className="text-sm text-muted-foreground mb-4">
                    {selectedComponent.description}
                  </p>
                )}

                {/* Code block */}
                <div className="rounded-lg bg-muted/50 border border-border p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap overflow-x-auto max-h-96 overflow-y-auto">
                  {selectedComponent.code}
                </div>

                {/* Props schema */}
                {selectedComponent.props_schema && selectedComponent.props_schema.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Variable className="h-3 w-3" /> Props Schema
                    </h4>
                    <div className="space-y-2">
                      {selectedComponent.props_schema.map((prop: any, i: number) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2"
                        >
                          <code className="rounded bg-primary/10 px-2 py-0.5 text-xs text-primary font-mono">
                            {prop.name}
                          </code>
                          <span className="text-xs text-muted-foreground">
                            {prop.type || 'any'}
                          </span>
                          {prop.required && (
                            <span className="text-[10px] text-rose-400 font-medium">required</span>
                          )}
                          {prop.default && (
                            <span className="text-xs text-muted-foreground ml-auto">
                              default: {prop.default}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Dependencies */}
                {selectedComponent.dependencies && selectedComponent.dependencies.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Code2 className="h-3 w-3" /> Dependencies
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedComponent.dependencies.map((dep) => (
                        <span
                          key={dep}
                          className="rounded-full bg-accent px-2.5 py-1 text-xs text-accent-foreground"
                        >
                          {dep}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tags */}
                {selectedComponent.tags.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Tag className="h-3 w-3" /> Tags
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedComponent.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tech info */}
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Tech Info
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[10px] text-muted-foreground uppercase">Language</p>
                      <p className="text-sm font-medium">{selectedComponent.language}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[10px] text-muted-foreground uppercase">Framework</p>
                      <p className="text-sm font-medium">{selectedComponent.framework}</p>
                    </div>
                  </div>
                </div>

                {/* Meta */}
                <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>
                    Created {new Date(selectedComponent.created_at).toLocaleDateString()}
                  </span>
                  <span>
                    Updated {new Date(selectedComponent.updated_at).toLocaleDateString()}
                  </span>
                  <span>{selectedComponent.usage_count} uses</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-24 text-muted-foreground">
              <Eye className="h-10 w-10 mb-3 opacity-40" />
              <p className="text-sm font-medium">Select a component to view</p>
              <p className="text-xs mt-1">Click on any component from the list</p>
            </div>
          )}
        </div>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setShowCreate(false)}
          />
          <div className="relative w-full max-w-2xl animate-scale-in rounded-xl border border-border bg-card shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold">Create New Component</h2>
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Animated Button"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <input
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Brief description of the component..."
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Code</label>
                <textarea
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="Paste your component code here..."
                  rows={10}
                  className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Language</label>
                  <select
                    value={newLanguage}
                    onChange={(e) => setNewLanguage(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="tsx">TSX</option>
                    <option value="jsx">JSX</option>
                    <option value="ts">TypeScript</option>
                    <option value="js">JavaScript</option>
                    <option value="html">HTML</option>
                    <option value="css">CSS</option>
                    <option value="vue">Vue</option>
                    <option value="svelte">Svelte</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Framework</label>
                  <select
                    value={newFramework}
                    onChange={(e) => setNewFramework(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="react">React</option>
                    <option value="next">Next.js</option>
                    <option value="vue">Vue</option>
                    <option value="svelte">Svelte</option>
                    <option value="angular">Angular</option>
                    <option value="html">Vanilla HTML</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {categories
                      .filter((c) => c.value !== 'all')
                      .map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tags (comma separated)</label>
                  <input
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                    placeholder="ui, animation, reusable"
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                Cancel
              </button>
              <button
                onClick={createComponent}
                disabled={!newName.trim() || !newCode.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                Create Component
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
