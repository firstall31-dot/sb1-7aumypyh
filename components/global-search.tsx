'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Search, MessageSquare, Bot, Component, LayoutTemplate, Code as Code2, ArrowRight, Hash, X } from 'lucide-react';

const searchCategories = [
  { key: 'prompts', label: 'Prompts', icon: MessageSquare, href: '/prompts' },
  { key: 'agents', label: 'Agents', icon: Bot, href: '/agents' },
  { key: 'components', label: 'Components', icon: Component, href: '/components' },
  { key: 'templates', label: 'Templates', icon: LayoutTemplate, href: '/templates' },
  { key: 'snippets', label: 'Snippets', icon: Code2, href: '/snippets' },
];

const quickActions = [
  { label: 'New Prompt', href: '/prompts/new', category: 'prompts' },
  { label: 'New Agent', href: '/agents/new', category: 'agents' },
  { label: 'New Component', href: '/components/new', category: 'components' },
  { label: 'New Template', href: '/templates/new', category: 'templates' },
  { label: 'New Snippet', href: '/snippets/new', category: 'snippets' },
  { label: 'Build New App', href: '/builder', category: 'builder' },
];

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredActions = query
    ? quickActions.filter((a) => a.label.toLowerCase().includes(query.toLowerCase()))
    : quickActions;

  const filteredCategories = query
    ? searchCategories.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
    : searchCategories;

  const allItems = [
    ...filteredCategories.map((c) => ({ type: 'nav' as const, ...c })),
    ...filteredActions.map((a) => ({ type: 'action' as const, ...a })),
  ];

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
        setQuery('');
        setSelectedIndex(0);
      }
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    },
    [open]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const executeItem = (item: (typeof allItems)[0]) => {
    if (item.type === 'nav') {
      router.push(item.href);
    } else {
      router.push(item.href);
    }
    setOpen(false);
    setQuery('');
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      <div className="fixed inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-lg animate-scale-in rounded-xl border border-border bg-card shadow-2xl overflow-hidden">
        {/* Search input */}
        <div className="flex items-center border-b border-border px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((i) => Math.min(i + 1, allItems.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((i) => Math.max(i - 1, 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                if (allItems[selectedIndex]) {
                  executeItem(allItems[selectedIndex]);
                }
              }
            }}
            placeholder="Search prompts, components, templates..."
            className="flex-1 bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground border border-border">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2 scrollbar-thin">
          {filteredCategories.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Navigate
              </p>
              {filteredCategories.map((cat, i) => {
                const globalIndex = i;
                return (
                  <button
                    key={cat.key}
                    onClick={() => executeItem({ type: 'nav', ...cat })}
                    onMouseEnter={() => setSelectedIndex(globalIndex)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      selectedIndex === globalIndex
                        ? 'bg-accent text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <cat.icon className="h-4 w-4 shrink-0" />
                    <span>{cat.label}</span>
                    <ArrowRight className="ml-auto h-3 w-3 opacity-50" />
                  </button>
                );
              })}
            </div>
          )}

          {filteredActions.length > 0 && (
            <div>
              <p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Quick Actions
              </p>
              {filteredActions.map((action, i) => {
                const globalIndex = filteredCategories.length + i;
                return (
                  <button
                    key={action.label}
                    onClick={() => executeItem({ type: 'action', ...action })}
                    onMouseEnter={() => setSelectedIndex(globalIndex)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      selectedIndex === globalIndex
                        ? 'bg-accent text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Hash className="h-4 w-4 shrink-0" />
                    <span>{action.label}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{action.category}</span>
                  </button>
                );
              })}
            </div>
          )}

          {allItems.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Search className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-sm">No results found</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 border-t border-border px-4 py-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <kbd className="rounded bg-muted px-1 py-0.5 border border-border">↑↓</kbd> Navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded bg-muted px-1 py-0.5 border border-border">↵</kbd> Open
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded bg-muted px-1 py-0.5 border border-border">esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  );
}
