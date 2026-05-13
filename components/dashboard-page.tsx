'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { MessageSquare, Bot, Component, LayoutTemplate, Code as Code2, Star, TrendingUp, ArrowRight, Sparkles, Zap, FolderOpen, Clock, Search, Plus, ChartBar as BarChart3, Activity } from 'lucide-react';

interface Stats {
  prompts: number;
  agents: number;
  components: number;
  templates: number;
  snippets: number;
  favorites: number;
}

interface RecentItem {
  id: string;
  title: string;
  type: string;
  updated_at: string;
}

const statCards = [
  { key: 'prompts' as const, label: 'Prompts', icon: MessageSquare, href: '/prompts', color: 'text-blue-400' },
  { key: 'agents' as const, label: 'Agents', icon: Bot, href: '/agents', color: 'text-emerald-400' },
  { key: 'components' as const, label: 'Components', icon: Component, href: '/components', color: 'text-amber-400' },
  { key: 'templates' as const, label: 'Templates', icon: LayoutTemplate, href: '/templates', color: 'text-rose-400' },
  { key: 'snippets' as const, label: 'Snippets', icon: Code2, href: '/snippets', color: 'text-teal-400' },
];

const quickStarters = [
  { label: 'SaaS Launch Pack', description: 'Complete prompt set for launching a SaaS', type: 'Collection', icon: FolderOpen },
  { label: 'AI Chatbot Builder', description: 'Agent + prompts for building chatbots', type: 'Playbook', icon: Bot },
  { label: 'Dashboard Starter', description: 'Components + template for dashboards', type: 'Kit', icon: Component },
  { label: 'Full-Stack API', description: 'Backend prompts + deployment scripts', type: 'Pack', icon: Code2 },
];

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({ prompts: 0, agents: 0, components: 0, templates: 0, snippets: 0, favorites: 0 });
  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;
    try {
      const [promptsRes, agentsRes, componentsRes, templatesRes, snippetsRes, favsRes] = await Promise.all([
        supabase.from('prompts').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('agents').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('components').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('templates').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('snippets').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('item_favorites').select('id', { count: 'exact' }).eq('user_id', user.id),
      ]);

      setStats({
        prompts: promptsRes.count || 0,
        agents: agentsRes.count || 0,
        components: componentsRes.count || 0,
        templates: templatesRes.count || 0,
        snippets: snippetsRes.count || 0,
        favorites: favsRes.count || 0,
      });

      // Get recent items across all tables
      const [recentPrompts, recentComponents, recentSnippets] = await Promise.all([
        supabase.from('prompts').select('id, title, updated_at').eq('user_id', user.id).order('updated_at', { ascending: false }).limit(3),
        supabase.from('components').select('id, name, updated_at').eq('user_id', user.id).order('updated_at', { ascending: false }).limit(3),
        supabase.from('snippets').select('id, title, updated_at').eq('user_id', user.id).order('updated_at', { ascending: false }).limit(3),
      ]);

      const items: RecentItem[] = [
        ...(recentPrompts.data || []).map((p) => ({ id: p.id, title: p.title, type: 'prompt', updated_at: p.updated_at })),
        ...(recentComponents.data || []).map((c) => ({ id: c.id, title: c.name, type: 'component', updated_at: c.updated_at })),
        ...(recentSnippets.data || []).map((s) => ({ id: s.id, title: s.title, type: 'snippet', updated_at: s.updated_at })),
      ].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()).slice(0, 6);

      setRecentItems(items);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const totalAssets = stats.prompts + stats.agents + stats.components + stats.templates + stats.snippets;

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back{user?.email ? `, ${user.email}` : ''}. You have {totalAssets} assets in your vault.
          </p>
        </div>
        <Link
          href="/builder"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Sparkles className="h-4 w-4" />
          Build New App
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => (
          <Link
            key={card.key}
            href={card.href}
            className="group rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md"
          >
            <div className="flex items-center justify-between mb-3">
              <card.icon className={cn('h-5 w-5', card.color)} />
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <p className="text-2xl font-bold">{stats[card.key]}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent items */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Recent Items</h2>
            </div>
            <Link href="/recent" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="p-2">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            ) : recentItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Activity className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">No recent items yet</p>
                <p className="text-xs mt-1">Start by creating your first prompt or component</p>
              </div>
            ) : (
              <div className="space-y-0.5">
                {recentItems.map((item) => (
                  <Link
                    key={`${item.type}-${item.id}`}
                    href={`/${item.type === 'prompt' ? 'prompts' : item.type === 'component' ? 'components' : 'snippets'}/${item.id}`}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent"
                  >
                    <div className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg',
                      item.type === 'prompt' && 'bg-blue-500/10 text-blue-400',
                      item.type === 'component' && 'bg-amber-500/10 text-amber-400',
                      item.type === 'snippet' && 'bg-teal-500/10 text-teal-400',
                    )}>
                      {item.type === 'prompt' && <MessageSquare className="h-4 w-4" />}
                      {item.type === 'component' && <Component className="h-4 w-4" />}
                      {item.type === 'snippet' && <Code2 className="h-4 w-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{item.type}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.updated_at).toLocaleDateString()}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick starters */}
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border px-5 py-4">
            <Zap className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Quick Starters</h2>
          </div>
          <div className="p-2">
            {quickStarters.map((starter) => (
              <button
                key={starter.label}
                className="flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-accent"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <starter.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{starter.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{starter.description}</p>
                </div>
                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {starter.type}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Assistant bar */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold">AI Assistant</h3>
            <p className="text-xs text-muted-foreground">Ask anything about your prompts, components, or get help building</p>
          </div>
          <Link
            href="/builder"
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            <Search className="h-3.5 w-3.5" />
            Ask AI
          </Link>
        </div>
      </div>
    </div>
  );
}
