'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { Clock, MessageSquare, Bot, Component, LayoutTemplate, Code as Code2, Search, X } from 'lucide-react';

interface RecentItem {
  id: string;
  title: string;
  type: string;
  category: string;
  updated_at: string;
}

const typeConfig: Record<string, { icon: any; href: string; color: string; label: string }> = {
  prompt: { icon: MessageSquare, href: '/prompts', color: 'text-blue-400 bg-blue-500/10', label: 'Prompt' },
  agent: { icon: Bot, href: '/agents', color: 'text-emerald-400 bg-emerald-500/10', label: 'Agent' },
  component: { icon: Component, href: '/components', color: 'text-amber-400 bg-amber-500/10', label: 'Component' },
  template: { icon: LayoutTemplate, href: '/templates', color: 'text-rose-400 bg-rose-500/10', label: 'Template' },
  snippet: { icon: Code2, href: '/snippets', color: 'text-teal-400 bg-teal-500/10', label: 'Snippet' },
};

export function RecentPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (user) loadRecent();
  }, [user]);

  const loadRecent = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const tables = [
        { table: 'prompts', type: 'prompt', titleCol: 'title' },
        { table: 'agents', type: 'agent', titleCol: 'name' },
        { table: 'components', type: 'component', titleCol: 'name' },
        { table: 'templates', type: 'template', titleCol: 'name' },
        { table: 'snippets', type: 'snippet', titleCol: 'title' },
      ];

      const allItems: RecentItem[] = [];
      await Promise.all(
        tables.map(async ({ table, type, titleCol }) => {
          const { data } = await supabase
            .from(table)
            .select(`id, ${titleCol}, category, updated_at`)
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false })
            .limit(10);
          if (data) {
            data.forEach((item: any) => {
              allItems.push({
                id: item.id,
                title: item[titleCol],
                type,
                category: item.category,
                updated_at: item.updated_at,
              });
            });
          }
        })
      );

      allItems.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
      setItems(allItems);
    } catch (err) {
      console.error('Failed to load recent items', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = items.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  const formatTime = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const diff = now.getTime() - then.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return then.toLocaleDateString();
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Recently Used</h1>
        <p className="text-sm text-muted-foreground mt-1">{items.length} items accessed recently</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search recent items..."
          className="flex h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-muted-foreground">
          <Clock className="h-10 w-10 mb-3 opacity-40" />
          <p className="text-sm font-medium">No recent items</p>
          <p className="text-xs mt-1">Start using prompts, components, and more</p>
        </div>
      ) : (
        <div className="space-y-1">
          {filtered.map((item) => {
            const config = typeConfig[item.type];
            if (!config) return null;
            return (
              <Link
                key={`${item.type}-${item.id}`}
                href={`${config.href}/${item.id}`}
                className="flex items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-accent"
              >
                <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', config.color)}>
                  <config.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {config.label} {item.category && `· ${item.category}`}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">{formatTime(item.updated_at)}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
