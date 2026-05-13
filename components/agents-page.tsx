'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import {
  Bot,
  Search,
  Plus,
  Star,
  X,
  Eye,
  Trash2,
  Settings,
  Brain,
  Wrench,
  Link2,
  Play,
  Copy,
  Thermometer,
  Tag,
  Sparkles,
  Zap,
} from 'lucide-react';

const models = ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku', 'grok-1'];

const toolOptions = [
  { id: 'web_search', label: 'Web Search', icon: Search },
  { id: 'code_execution', label: 'Code Execution', icon: Play },
  { id: 'file_access', label: 'File Access', icon: Wrench },
  { id: 'api_calls', label: 'API Calls', icon: Link2 },
  { id: 'memory', label: 'Long-term Memory', icon: Brain },
];

interface Agent {
  id: string;
  name: string;
  description: string;
  system_prompt: string;
  personality: string;
  tools: any[];
  memory_config: any;
  knowledge_base: any[];
  model: string;
  temperature: number;
  tags: string[];
  is_favorite: boolean;
  is_public: boolean;
  usage_count: number;
  chained_agents: string[];
  created_at: string;
  updated_at: string;
}

export function AgentsPage() {
  const { user } = useAuth();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'usage'>('updated');

  // Create form
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSystemPrompt, setNewSystemPrompt] = useState('');
  const [newPersonality, setNewPersonality] = useState('');
  const [newModel, setNewModel] = useState('gpt-4');
  const [newTemperature, setNewTemperature] = useState(0.7);
  const [newTools, setNewTools] = useState<string[]>([]);
  const [newTags, setNewTags] = useState('');

  useEffect(() => {
    if (user) loadAgents();
  }, [user, sortBy]);

  const loadAgents = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('agents')
        .select('*')
        .eq('user_id', user.id)
        .order(sortBy === 'updated' ? 'updated_at' : sortBy === 'created' ? 'created_at' : 'usage_count', { ascending: false });
      if (!error && data) setAgents(data as Agent[]);
    } catch (err) {
      console.error('Failed to load agents', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAgents = agents.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.description.toLowerCase().includes(search.toLowerCase()) ||
    a.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  const createAgent = async () => {
    if (!user || !newName.trim()) return;
    const tags = newTags.split(',').map((t) => t.trim()).filter(Boolean);
    const { error } = await supabase.from('agents').insert({
      user_id: user.id,
      name: newName,
      description: newDescription,
      system_prompt: newSystemPrompt,
      personality: newPersonality,
      model: newModel,
      temperature: newTemperature,
      tools: newTools.map((id) => ({ id, enabled: true })),
      tags,
    });
    if (!error) {
      setShowCreate(false);
      resetForm();
      loadAgents();
    }
  };

  const resetForm = () => {
    setNewName('');
    setNewDescription('');
    setNewSystemPrompt('');
    setNewPersonality('');
    setNewModel('gpt-4');
    setNewTemperature(0.7);
    setNewTools([]);
    setNewTags('');
  };

  const toggleFavorite = async (agent: Agent) => {
    await supabase.from('agents').update({ is_favorite: !agent.is_favorite }).eq('id', agent.id);
    loadAgents();
  };

  const deleteAgent = async (id: string) => {
    await supabase.from('agents').delete().eq('id', id);
    if (selectedAgent?.id === id) setSelectedAgent(null);
    loadAgents();
  };

  const toggleTool = (toolId: string) => {
    setNewTools((prev) => prev.includes(toolId) ? prev.filter((t) => t !== toolId) : [...prev, toolId]);
  };

  const modelColor = (model: string) => {
    if (model.includes('gpt-4')) return 'bg-emerald-500/10 text-emerald-400';
    if (model.includes('claude')) return 'bg-amber-500/10 text-amber-400';
    if (model.includes('grok')) return 'bg-rose-500/10 text-rose-400';
    return 'bg-gray-500/10 text-gray-400';
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Agents Studio</h1>
          <p className="text-sm text-muted-foreground mt-1">{agents.length} agents configured</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Agent
        </button>
      </div>

      {/* Search & Sort */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agents by name, description, or tags..."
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

      {/* Content */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Agent list */}
        <div className="lg:col-span-2 space-y-2">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : filteredAgents.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-muted-foreground">
              <Bot className="h-10 w-10 mb-3 opacity-40" />
              <p className="text-sm font-medium">No agents found</p>
              <p className="text-xs mt-1">Create your first AI agent</p>
            </div>
          ) : (
            filteredAgents.map((agent) => (
              <button
                key={agent.id}
                onClick={() => setSelectedAgent(agent)}
                className={cn(
                  'w-full text-left rounded-xl border bg-card p-4 transition-all hover:shadow-md',
                  selectedAgent?.id === agent.id ? 'border-primary glow-sm' : 'border-border hover:border-primary/30'
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
                      <Bot className="h-4 w-4 text-emerald-400" />
                    </div>
                    <h3 className="text-sm font-semibold truncate">{agent.name}</h3>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(agent); }}
                    className="p-1 rounded hover:bg-accent transition-colors"
                  >
                    <Star className={cn('h-3.5 w-3.5', agent.is_favorite ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground')} />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{agent.description || 'No description'}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', modelColor(agent.model))}>
                    {agent.model}
                  </span>
                  {agent.tags.slice(0, 2).map((tag) => (
                    <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                  <span className="ml-auto text-[10px] text-muted-foreground">
                    {agent.usage_count} uses
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-3">
          {selectedAgent ? (
            <div className="rounded-xl border border-border bg-card animate-slide-in-right">
              <div className="border-b border-border px-5 py-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                      <Bot className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold">{selectedAgent.name}</h2>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', modelColor(selectedAgent.model))}>
                          {selectedAgent.model}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          Temp: {selectedAgent.temperature}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                      <Play className="h-3 w-3" /> Test
                    </button>
                    <button onClick={() => deleteAgent(selectedAgent.id)} className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* Description */}
                {selectedAgent.description && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Description</h4>
                    <p className="text-sm text-foreground">{selectedAgent.description}</p>
                  </div>
                )}

                {/* System Prompt */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3" /> System Prompt
                  </h4>
                  <div className="rounded-lg bg-muted/50 border border-border p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap">
                    {selectedAgent.system_prompt || 'No system prompt configured'}
                  </div>
                </div>

                {/* Personality */}
                {selectedAgent.personality && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Brain className="h-3 w-3" /> Personality
                    </h4>
                    <p className="text-sm text-foreground">{selectedAgent.personality}</p>
                  </div>
                )}

                {/* Tools */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Wrench className="h-3 w-3" /> Tools
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedAgent.tools && selectedAgent.tools.length > 0 ? (
                      selectedAgent.tools.map((tool: any, i: number) => (
                        <span key={i} className={cn(
                          'rounded-full px-2.5 py-1 text-xs font-medium',
                          tool.enabled !== false ? 'bg-emerald-500/10 text-emerald-400' : 'bg-muted text-muted-foreground'
                        )}>
                          {tool.id || tool}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">No tools configured</span>
                    )}
                  </div>
                </div>

                {/* Temperature */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Thermometer className="h-3 w-3" /> Temperature
                  </h4>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${selectedAgent.temperature * 100}%` }} />
                    </div>
                    <span className="text-sm font-mono">{selectedAgent.temperature}</span>
                  </div>
                </div>

                {/* Tags */}
                {selectedAgent.tags.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Tag className="h-3 w-3" /> Tags
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedAgent.tags.map((tag) => (
                        <span key={tag} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Meta */}
                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
                  <span>Created {new Date(selectedAgent.created_at).toLocaleDateString()}</span>
                  <span>Updated {new Date(selectedAgent.updated_at).toLocaleDateString()}</span>
                  <span>{selectedAgent.usage_count} uses</span>
                  {selectedAgent.is_public && <span className="text-emerald-400">Public</span>}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-24 text-muted-foreground">
              <Eye className="h-10 w-10 mb-3 opacity-40" />
              <p className="text-sm font-medium">Select an agent to view</p>
              <p className="text-xs mt-1">Click on any agent from the list</p>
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
              <h2 className="text-lg font-semibold">Create New Agent</h2>
              <button onClick={() => setShowCreate(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Agent Name</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Code Review Assistant"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <input
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="What does this agent do?"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">System Prompt</label>
                <textarea
                  value={newSystemPrompt}
                  onChange={(e) => setNewSystemPrompt(e.target.value)}
                  placeholder="You are a helpful AI assistant that..."
                  rows={6}
                  className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Personality</label>
                <input
                  value={newPersonality}
                  onChange={(e) => setNewPersonality(e.target.value)}
                  placeholder="e.g., Professional, concise, helpful"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Model</label>
                  <select
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {models.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Temperature: {newTemperature}</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={newTemperature}
                    onChange={(e) => setNewTemperature(parseFloat(e.target.value))}
                    className="w-full mt-2"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Tools</label>
                <div className="flex flex-wrap gap-2">
                  {toolOptions.map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() => toggleTool(tool.id)}
                      className={cn(
                        'flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                        newTools.includes(tool.id)
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border text-muted-foreground hover:bg-accent hover:text-foreground'
                      )}
                    >
                      <tool.icon className="h-3 w-3" />
                      {tool.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Tags (comma separated)</label>
                <input
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="code-review, assistant, python"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
              <button onClick={() => setShowCreate(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">
                Cancel
              </button>
              <button
                onClick={createAgent}
                disabled={!newName.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                Create Agent
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
