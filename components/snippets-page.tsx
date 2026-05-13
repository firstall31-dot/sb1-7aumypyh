'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { Code as Code2, Search, Plus, Star, Copy, X, Eye, Trash2, Tag, Check } from 'lucide-react';

const categories = [
  { value: 'all', label: 'All' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'script', label: 'Scripts' },
  { value: 'sql', label: 'SQL' },
  { value: 'docker', label: 'Docker' },
  { value: 'config', label: 'Config' },
  { value: 'best_practice', label: 'Best Practices' },
  { value: 'checklist', label: 'Checklists' },
  { value: 'general', label: 'General' },
];

const languages = ['typescript', 'javascript', 'python', 'sql', 'bash', 'yaml', 'json', 'dockerfile', 'css', 'html', 'other'];

interface Snippet {
  id: string;
  title: string;
  content: string;
  language: string;
  category: string;
  tags: string[];
  is_favorite: boolean;
  is_public: boolean;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

export function SnippetsPage() {
  const { user } = useAuth();
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'usage'>('updated');
  const [copied, setCopied] = useState(false);

  // Create form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newLanguage, setNewLanguage] = useState('typescript');
  const [newCategory, setNewCategory] = useState('general');
  const [newTags, setNewTags] = useState('');

  useEffect(() => {
    if (user) loadSnippets();
  }, [user, category, sortBy]);

  const loadSnippets = async () => {
    if (!user) return;
    setLoading(true);
    try {
      let query = supabase
        .from('snippets')
        .select('*')
        .eq('user_id', user.id)
        .order(sortBy === 'updated' ? 'updated_at' : sortBy === 'created' ? 'created_at' : 'usage_count', { ascending: false });
      if (category !== 'all') query = query.eq('category', category);
      const { data, error } = await query;
      if (!error && data) setSnippets(data as Snippet[]);
    } catch (err) {
      console.error('Failed to load snippets', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSnippets = snippets.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.content.toLowerCase().includes(search.toLowerCase()) ||
    s.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  const createSnippet = async () => {
    if (!user || !newTitle.trim() || !newContent.trim()) return;
    const tags = newTags.split(',').map((t) => t.trim()).filter(Boolean);
    const { error } = await supabase.from('snippets').insert({
      user_id: user.id,
      title: newTitle,
      content: newContent,
      language: newLanguage,
      category: newCategory,
      tags,
    });
    if (!error) {
      setShowCreate(false);
      setNewTitle('');
      setNewContent('');
      setNewTags('');
      loadSnippets();
    }
  };

  const toggleFavorite = async (snippet: Snippet) => {
    await supabase.from('snippets').update({ is_favorite: !snippet.is_favorite }).eq('id', snippet.id);
    loadSnippets();
  };

  const deleteSnippet = async (id: string) => {
    await supabase.from('snippets').delete().eq('id', id);
    if (selectedSnippet?.id === id) setSelectedSnippet(null);
    loadSnippets();
  };

  const copySnippet = (snippet: Snippet) => {
    navigator.clipboard.writeText(snippet.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const categoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      frontend: 'bg-blue-500/10 text-blue-400',
      backend: 'bg-emerald-500/10 text-emerald-400',
      script: 'bg-amber-500/10 text-amber-400',
      sql: 'bg-rose-500/10 text-rose-400',
      docker: 'bg-cyan-500/10 text-cyan-400',
      config: 'bg-teal-500/10 text-teal-400',
      best_practice: 'bg-orange-500/10 text-orange-400',
      checklist: 'bg-pink-500/10 text-pink-400',
      general: 'bg-gray-500/10 text-gray-400',
    };
    return colors[cat] || colors.general;
  };

  const langColor = (lang: string) => {
    const colors: Record<string, string> = {
      typescript: 'bg-blue-500/10 text-blue-400',
      javascript: 'bg-yellow-500/10 text-yellow-400',
      python: 'bg-green-500/10 text-green-400',
      sql: 'bg-rose-500/10 text-rose-400',
      bash: 'bg-gray-500/10 text-gray-400',
      yaml: 'bg-pink-500/10 text-pink-400',
      dockerfile: 'bg-cyan-500/10 text-cyan-400',
    };
    return colors[lang] || 'bg-muted text-muted-foreground';
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Snippets & Tools</h1>
          <p className="text-sm text-muted-foreground mt-1">{snippets.length} snippets in your collection</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Snippet
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search snippets..."
            className="flex h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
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

      {/* Content */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Snippet list */}
        <div className="lg:col-span-2 space-y-2">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : filteredSnippets.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-muted-foreground">
              <Code2 className="h-10 w-10 mb-3 opacity-40" />
              <p className="text-sm font-medium">No snippets found</p>
              <p className="text-xs mt-1">Save your first code snippet</p>
            </div>
          ) : (
            filteredSnippets.map((snippet) => (
              <button
                key={snippet.id}
                onClick={() => setSelectedSnippet(snippet)}
                className={cn(
                  'w-full text-left rounded-xl border bg-card p-4 transition-all hover:shadow-md',
                  selectedSnippet?.id === snippet.id ? 'border-primary glow-sm' : 'border-border hover:border-primary/30'
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-sm font-semibold truncate">{snippet.title}</h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(snippet); }}
                      className="p-1 rounded hover:bg-accent transition-colors"
                    >
                      <Star className={cn('h-3.5 w-3.5', snippet.is_favorite ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground')} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); copySnippet(snippet); }}
                      className="p-1 rounded hover:bg-accent transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3 font-mono">{snippet.content}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', categoryColor(snippet.category))}>
                    {snippet.category}
                  </span>
                  <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', langColor(snippet.language))}>
                    {snippet.language}
                  </span>
                  {snippet.tags.slice(0, 1).map((tag) => (
                    <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                  <span className="ml-auto text-[10px] text-muted-foreground">{snippet.usage_count} uses</span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-3">
          {selectedSnippet ? (
            <div className="rounded-xl border border-border bg-card animate-slide-in-right">
              <div className="border-b border-border px-5 py-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">{selectedSnippet.title}</h2>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', categoryColor(selectedSnippet.category))}>
                        {selectedSnippet.category}
                      </span>
                      <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', langColor(selectedSnippet.language))}>
                        {selectedSnippet.language}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => copySnippet(selectedSnippet)}
                      className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                    >
                      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                    <button onClick={() => deleteSnippet(selectedSnippet.id)} className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {/* Code content */}
                <div>
                  <div className="rounded-lg bg-muted/50 border border-border overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border px-4 py-2">
                      <span className="text-xs text-muted-foreground font-mono">{selectedSnippet.language}</span>
                      <button
                        onClick={() => copySnippet(selectedSnippet)}
                        className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                    <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed">
                      <code>{selectedSnippet.content}</code>
                    </pre>
                  </div>
                </div>

                {/* Tags */}
                {selectedSnippet.tags.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Tag className="h-3 w-3" /> Tags
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSnippet.tags.map((tag) => (
                        <span key={tag} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Meta */}
                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
                  <span>Created {new Date(selectedSnippet.created_at).toLocaleDateString()}</span>
                  <span>Updated {new Date(selectedSnippet.updated_at).toLocaleDateString()}</span>
                  <span>{selectedSnippet.usage_count} uses</span>
                  {selectedSnippet.is_public && <span className="text-emerald-400">Public</span>}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-24 text-muted-foreground">
              <Eye className="h-10 w-10 mb-3 opacity-40" />
              <p className="text-sm font-medium">Select a snippet to view</p>
              <p className="text-xs mt-1">Click on any snippet from the list</p>
            </div>
          )}
        </div>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setShowCreate(false)} />
          <div className="relative w-full max-w-2xl animate-scale-in rounded-xl border border-border bg-card shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold">Create New Snippet</h2>
              <button onClick={() => setShowCreate(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Supabase Auth Helper"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Code</label>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Paste your code here..."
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
                    {languages.map((l) => (
                      <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {categories.filter(c => c.value !== 'all').map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Tags (comma separated)</label>
                <input
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="auth, supabase, helper"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
              <button onClick={() => setShowCreate(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">
                Cancel
              </button>
              <button
                onClick={createSnippet}
                disabled={!newTitle.trim() || !newContent.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                Create Snippet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
