'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import {
  LayoutTemplate,
  Search,
  Plus,
  Star,
  Copy,
  X,
  Eye,
  Trash2,
  FolderTree,
  Tag,
  ArrowRight,
  Download,
  ExternalLink,
} from 'lucide-react';

const categories = [
  { value: 'all', label: 'All' },
  { value: 'saas', label: 'SaaS' },
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'ecommerce', label: 'E-Commerce' },
  { value: 'ai_app', label: 'AI App' },
  { value: 'multi_tenant', label: 'Multi-Tenant' },
  { value: 'api', label: 'API' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'general', label: 'General' },
];

const categoryColors: Record<string, string> = {
  saas: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  dashboard: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  ecommerce: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  ai_app: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  multi_tenant: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  api: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
  portfolio: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  general: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

const categoryBadgeColors: Record<string, string> = {
  saas: 'bg-blue-500/15 text-blue-400',
  dashboard: 'bg-emerald-500/15 text-emerald-400',
  ecommerce: 'bg-amber-500/15 text-amber-400',
  ai_app: 'bg-rose-500/15 text-rose-400',
  multi_tenant: 'bg-cyan-500/15 text-cyan-400',
  api: 'bg-teal-500/15 text-teal-400',
  portfolio: 'bg-orange-500/15 text-orange-400',
  general: 'bg-gray-500/15 text-gray-400',
};

interface Template {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: string;
  tech_stack: string[];
  tags: string[];
  folder_structure: string;
  usage_count: number;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export function TemplatesPage() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'usage'>('updated');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // Create form state
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState('general');
  const [newTechStack, setNewTechStack] = useState('');
  const [newTags, setNewTags] = useState('');

  useEffect(() => {
    if (user) loadTemplates();
  }, [user, category, sortBy]);

  const loadTemplates = async () => {
    if (!user) return;
    setLoading(true);
    try {
      let query = supabase
        .from('templates')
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
        setTemplates(data as Template[]);
      }
    } catch (err) {
      console.error('Failed to load templates', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = templates.filter((t) => {
    const q = search.toLowerCase();
    return (
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  });

  const createTemplate = async () => {
    if (!user || !newName.trim() || !newDescription.trim()) return;
    const tech_stack = newTechStack
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const tags = newTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const { error } = await supabase.from('templates').insert({
      user_id: user.id,
      name: newName,
      description: newDescription,
      category: newCategory,
      tech_stack,
      tags,
      folder_structure: '',
      usage_count: 0,
      is_favorite: false,
    });
    if (!error) {
      setShowCreate(false);
      setNewName('');
      setNewDescription('');
      setNewCategory('general');
      setNewTechStack('');
      setNewTags('');
      loadTemplates();
    }
  };

  const deleteTemplate = async (id: string) => {
    await supabase.from('templates').delete().eq('id', id);
    if (selectedTemplate?.id === id) setSelectedTemplate(null);
    loadTemplates();
  };

  const toggleFavorite = async (template: Template) => {
    await supabase
      .from('templates')
      .update({ is_favorite: !template.is_favorite })
      .eq('id', template.id);
    loadTemplates();
  };

  const getCategoryLabel = (value: string) => {
    const cat = categories.find((c) => c.value === value);
    return cat ? cat.label : value;
  };

  const renderFolderTree = (structure: string) => {
    if (!structure) {
      return (
        <p className="text-xs text-muted-foreground italic">No folder structure defined</p>
      );
    }
    const lines = structure.split('\n').filter(Boolean);
    return (
      <div className="rounded-lg bg-muted/50 border border-border p-4 font-mono text-xs leading-loose">
        {lines.map((line, i) => {
          const indent = line.search(/\S/);
          const isLast = i === lines.length - 1;
          const prefix = indent > 0 ? '│  '.repeat(indent / 2) : '';
          const connector = indent > 0 ? (isLast ? '└── ' : '├── ') : '';
          return (
            <div key={i} className="flex items-center">
              <span className="text-muted-foreground select-none">{prefix}{connector}</span>
              <span className="text-foreground">{line.trim()}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Templates Hub</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {templates.length} template{templates.length !== 1 ? 's' : ''} in your collection
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Template
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates by name, description, or tags..."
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
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'updated' | 'created' | 'usage')}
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

      {/* Loading state */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : filteredTemplates.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-24 text-muted-foreground">
          <LayoutTemplate className="h-12 w-12 mb-4 opacity-30" />
          <p className="text-sm font-medium">
            {search || category !== 'all'
              ? 'No templates match your filters'
              : 'No templates yet'}
          </p>
          <p className="text-xs mt-1.5 max-w-xs text-center">
            {search || category !== 'all'
              ? 'Try adjusting your search or category filter'
              : 'Create your first template to get started building reusable project scaffolds'}
          </p>
          {!search && category === 'all' && (
            <button
              onClick={() => setShowCreate(true)}
              className="mt-4 flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Template
            </button>
          )}
        </div>
      ) : (
        /* Template grid */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              onClick={() => setSelectedTemplate(template)}
              className={cn(
                'group relative cursor-pointer rounded-xl border bg-card p-5 transition-all hover:shadow-md',
                selectedTemplate?.id === template.id
                  ? 'border-primary shadow-md'
                  : 'border-border hover:border-primary/30'
              )}
            >
              {/* Favorite star */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(template);
                }}
                className="absolute right-3 top-3 rounded-md p-1 transition-colors hover:bg-accent"
              >
                <Star
                  className={cn(
                    'h-4 w-4 transition-colors',
                    template.is_favorite
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-muted-foreground group-hover:text-foreground'
                  )}
                />
              </button>

              {/* Category badge */}
              <span
                className={cn(
                  'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                  categoryColors[template.category] || categoryColors.general
                )}
              >
                {getCategoryLabel(template.category)}
              </span>

              {/* Name */}
              <h3 className="mt-3 text-sm font-semibold leading-snug pr-6 line-clamp-1">
                {template.name}
              </h3>

              {/* Description */}
              <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {template.description}
              </p>

              {/* Tech stack pills */}
              {template.tech_stack && template.tech_stack.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {template.tech_stack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                  {template.tech_stack.length > 4 && (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                      +{template.tech_stack.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Tags */}
              {template.tags && template.tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {template.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-0.5 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                  {template.tags.length > 3 && (
                    <span className="text-[10px] text-muted-foreground">
                      +{template.tags.length - 3}
                    </span>
                  )}
                </div>
              )}

              {/* Footer */}
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Copy className="h-3 w-3" />
                  {template.usage_count} use{template.usage_count !== 1 ? 's' : ''}
                </span>
                <span className="flex items-center gap-1">
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  View details
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail panel / modal */}
      {selectedTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setSelectedTemplate(null)}
          />
          <div className="relative w-full max-w-2xl animate-scale-in rounded-xl border border-border bg-card shadow-2xl max-h-[85vh] overflow-y-auto">
            {/* Modal header */}
            <div className="border-b border-border px-6 py-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-lg',
                      categoryBadgeColors[selectedTemplate.category] || categoryBadgeColors.general
                    )}
                  >
                    <LayoutTemplate className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">{selectedTemplate.name}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                          categoryColors[selectedTemplate.category] || categoryColors.general
                        )}
                      >
                        {getCategoryLabel(selectedTemplate.category)}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        Updated {new Date(selectedTemplate.updated_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleFavorite(selectedTemplate)}
                    className="rounded-lg p-1.5 transition-colors hover:bg-accent"
                  >
                    <Star
                      className={cn(
                        'h-4 w-4',
                        selectedTemplate.is_favorite
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground'
                      )}
                    />
                  </button>
                  <button
                    onClick={() => setSelectedTemplate(null)}
                    className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Modal body */}
            <div className="p-6 space-y-5">
              {/* Description */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Description
                </h4>
                <p className="text-sm text-foreground leading-relaxed">
                  {selectedTemplate.description}
                </p>
              </div>

              {/* Tech stack */}
              {selectedTemplate.tech_stack && selectedTemplate.tech_stack.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Tech Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTemplate.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
                      >
                        <Download className="h-3 w-3" />
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Folder structure */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FolderTree className="h-3.5 w-3.5" />
                  Folder Structure
                </h4>
                {renderFolderTree(selectedTemplate.folder_structure)}
              </div>

              {/* Tags */}
              {selectedTemplate.tags && selectedTemplate.tags.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" />
                    Tags
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTemplate.tags.map((tag) => (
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

              {/* Meta info */}
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Meta
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-muted-foreground">Created</span>
                    <p className="font-medium mt-0.5">
                      {new Date(selectedTemplate.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Last Updated</span>
                    <p className="font-medium mt-0.5">
                      {new Date(selectedTemplate.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Usage Count</span>
                    <p className="font-medium mt-0.5">
                      {selectedTemplate.usage_count} use{selectedTemplate.usage_count !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Category</span>
                    <p className="font-medium mt-0.5">
                      {getCategoryLabel(selectedTemplate.category)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex items-center justify-between border-t border-border px-6 py-4">
              <button
                onClick={() => deleteTemplate(selectedTemplate.id)}
                className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open
                </button>
                <button className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                  <Copy className="h-3.5 w-3.5" />
                  Use Template
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create template modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setShowCreate(false)}
          />
          <div className="relative w-full max-w-xl animate-scale-in rounded-xl border border-border bg-card shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold">Create New Template</h2>
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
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
                  placeholder="e.g., SaaS Starter Kit"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe what this template includes and when to use it..."
                  rows={3}
                  className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y"
                />
              </div>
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
                <label className="text-sm font-medium">Tech Stack (comma separated)</label>
                <input
                  value={newTechStack}
                  onChange={(e) => setNewTechStack(e.target.value)}
                  placeholder="Next.js, Supabase, Tailwind CSS, TypeScript"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Tags (comma separated)</label>
                <input
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="saas, starter, authentication"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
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
                onClick={createTemplate}
                disabled={!newName.trim() || !newDescription.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                Create Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
