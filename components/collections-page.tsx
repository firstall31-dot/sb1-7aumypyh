'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { FolderOpen, Plus, X, Trash2, CreditCard as Edit3, ChevronRight, MessageSquare, Bot, Component, LayoutTemplate, Code as Code2 } from 'lucide-react';

interface Collection {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  parent_id: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  item_count?: number;
}

const colorOptions = [
  { value: '', label: 'Default' },
  { value: 'text-blue-400', label: 'Blue' },
  { value: 'text-emerald-400', label: 'Green' },
  { value: 'text-amber-400', label: 'Amber' },
  { value: 'text-rose-400', label: 'Rose' },
  { value: 'text-cyan-400', label: 'Cyan' },
  { value: 'text-teal-400', label: 'Teal' },
  { value: 'text-orange-400', label: 'Orange' },
];

export function CollectionsPage() {
  const { user } = useAuth();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newColor, setNewColor] = useState('');

  useEffect(() => {
    if (user) loadCollections();
  }, [user]);

  const loadCollections = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('collections')
        .select('*')
        .eq('user_id', user.id)
        .order('sort_order', { ascending: true });
      if (!error && data) {
        // Count items in each collection
        const enriched = await Promise.all(
          (data as Collection[]).map(async (col) => {
            const [p, a, c, t, s] = await Promise.all([
              supabase.from('prompts').select('id', { count: 'exact', head: true }).eq('collection_id', col.id),
              supabase.from('agents').select('id', { count: 'exact', head: true }).eq('collection_id', col.id),
              supabase.from('components').select('id', { count: 'exact', head: true }).eq('collection_id', col.id),
              supabase.from('templates').select('id', { count: 'exact', head: true }).eq('collection_id', col.id),
              supabase.from('snippets').select('id', { count: 'exact', head: true }).eq('collection_id', col.id),
            ]);
            return { ...col, item_count: (p.count || 0) + (a.count || 0) + (c.count || 0) + (t.count || 0) + (s.count || 0) };
          })
        );
        setCollections(enriched);
      }
    } catch (err) {
      console.error('Failed to load collections', err);
    } finally {
      setLoading(false);
    }
  };

  const createCollection = async () => {
    if (!user || !newName.trim()) return;
    const { error } = await supabase.from('collections').insert({
      user_id: user.id,
      name: newName,
      description: newDescription,
      color: newColor,
    });
    if (!error) {
      setShowCreate(false);
      setNewName('');
      setNewDescription('');
      setNewColor('');
      loadCollections();
    }
  };

  const deleteCollection = async (id: string) => {
    await supabase.from('collections').delete().eq('id', id);
    loadCollections();
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Collections</h1>
          <p className="text-sm text-muted-foreground mt-1">{collections.length} collections</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Collection
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : collections.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-muted-foreground">
          <FolderOpen className="h-10 w-10 mb-3 opacity-40" />
          <p className="text-sm font-medium">No collections yet</p>
          <p className="text-xs mt-1">Create collections to organize your assets</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((col) => (
            <div
              key={col.id}
              className="group rounded-xl border border-border bg-card p-5 transition-all hover:shadow-md hover:border-primary/30"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10', col.color || 'text-primary')}>
                    <FolderOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">{col.name}</h3>
                    {col.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{col.description}</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => deleteCollection(col.id)}
                  className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-accent transition-all"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{col.item_count || 0} items</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setShowCreate(false)} />
          <div className="relative w-full max-w-md animate-scale-in rounded-xl border border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold">New Collection</h2>
              <button onClick={() => setShowCreate(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., SaaS Launch Pack"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <input
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="What's this collection for?"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Color</label>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setNewColor(opt.value)}
                      className={cn(
                        'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                        newColor === opt.value ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent',
                        opt.value || 'text-primary'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
              <button onClick={() => setShowCreate(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">
                Cancel
              </button>
              <button
                onClick={createCollection}
                disabled={!newName.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
