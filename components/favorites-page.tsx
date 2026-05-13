'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { Star, MessageSquare, Bot, Component, LayoutTemplate, Code as Code2, Search, X } from 'lucide-react';

interface FavoriteItem {
  id: string;
  item_type: string;
  item_id: string;
  created_at: string;
  // Joined data
  title?: string;
  name?: string;
  category?: string;
}

const typeConfig: Record<string, { icon: any; href: string; color: string; label: string }> = {
  prompt: { icon: MessageSquare, href: '/prompts', color: 'text-blue-400 bg-blue-500/10', label: 'Prompt' },
  agent: { icon: Bot, href: '/agents', color: 'text-emerald-400 bg-emerald-500/10', label: 'Agent' },
  component: { icon: Component, href: '/components', color: 'text-amber-400 bg-amber-500/10', label: 'Component' },
  template: { icon: LayoutTemplate, href: '/templates', color: 'text-rose-400 bg-rose-500/10', label: 'Template' },
  snippet: { icon: Code2, href: '/snippets', color: 'text-teal-400 bg-teal-500/10', label: 'Snippet' },
};

export function FavoritesPage() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (user) loadFavorites();
  }, [user]);

  const loadFavorites = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('item_favorites')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (!error && data) {
        // Enrich with item data from respective tables
        const enriched = await Promise.all(
          (data as FavoriteItem[]).map(async (fav) => {
            const table = fav.item_type === 'prompt' ? 'prompts' : fav.item_type === 'agent' ? 'agents' : fav.item_type === 'component' ? 'components' : fav.item_type === 'template' ? 'templates' : 'snippets';
            const { data: item } = await supabase.from(table).select('title, name, category').eq('id', fav.item_id).maybeSingle();
            return { ...fav, title: item?.title || item?.name || 'Untitled', category: item?.category };
          })
        );
        setFavorites(enriched);
      }
    } catch (err) {
      console.error('Failed to load favorites', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = favorites.filter((f) => {
    const matchesSearch = (f.title || '').toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || f.item_type === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Favorites</h1>
        <p className="text-sm text-muted-foreground mt-1">{favorites.length} favorited items</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search favorites..."
            className="flex h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'prompt', 'agent', 'component', 'template', 'snippet'].map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
              filter === type ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
            )}
          >
            {type === 'all' ? 'All' : typeConfig[type]?.label || type}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-muted-foreground">
          <Star className="h-10 w-10 mb-3 opacity-40" />
          <p className="text-sm font-medium">No favorites yet</p>
          <p className="text-xs mt-1">Star items from any library to add them here</p>
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((fav) => {
            const config = typeConfig[fav.item_type];
            if (!config) return null;
            return (
              <Link
                key={fav.id}
                href={`${config.href}/${fav.item_id}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:shadow-md hover:border-primary/30"
              >
                <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', config.color)}>
                  <config.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{fav.title}</p>
                  <p className="text-xs text-muted-foreground">{config.label}</p>
                </div>
                <Star className="h-4 w-4 fill-amber-400 text-amber-400 shrink-0" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
