'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Sparkles, ArrowRight, MessageSquare, Bot, Component, LayoutTemplate, Code as Code2, Check, Lightbulb, Zap, Target, Layers, ChevronRight } from 'lucide-react';

const steps = [
  { id: 1, label: 'Describe', icon: Target },
  { id: 2, label: 'Analyze', icon: Lightbulb },
  { id: 3, label: 'Assemble', icon: Layers },
  { id: 4, label: 'Launch', icon: Zap },
];

const projectTypes = [
  { id: 'saas', label: 'SaaS Application', icon: Layers, description: 'Multi-tenant app with auth, billing, dashboard' },
  { id: 'dashboard', label: 'Admin Dashboard', icon: Component, description: 'Analytics, charts, data management' },
  { id: 'ecommerce', label: 'E-commerce', icon: LayoutTemplate, description: 'Products, cart, checkout, payments' },
  { id: 'ai_app', label: 'AI Application', icon: Bot, description: 'Chat, agents, AI-powered features' },
  { id: 'api', label: 'API / Backend', icon: Code2, description: 'REST/GraphQL API, microservices' },
  { id: 'portfolio', label: 'Portfolio / Landing', icon: MessageSquare, description: 'Showcase, marketing, blog' },
];

const techStacks = [
  'Next.js', 'React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS',
  'Prisma', 'Redis', 'Docker', 'Vercel', 'Stripe', 'OpenAI',
];

export function BuilderPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [projectDesc, setProjectDesc] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const toggleTech = (tech: string) => {
    setSelectedTech((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setGenerated(true);
      setCurrentStep(4);
    }, 2500);
  };

  const recommendedPrompts = [
    { title: 'SaaS Auth System Prompt', category: 'system', type: 'prompt' },
    { title: 'Dashboard Layout Generator', category: 'uiux', type: 'prompt' },
    { title: 'Supabase RLS Policies', category: 'backend', type: 'prompt' },
    { title: 'Stripe Integration Guide', category: 'backend', type: 'prompt' },
  ];

  const recommendedComponents = [
    { name: 'Dashboard Sidebar', category: 'layout' },
    { name: 'Auth Form', category: 'form' },
    { name: 'Data Table', category: 'dashboard' },
    { name: 'Stats Card', category: 'dashboard' },
  ];

  const recommendedTemplates = [
    { name: 'Next.js SaaS Starter', category: 'saas' },
    { name: 'Supabase Auth Template', category: 'saas' },
  ];

  return (
    <div className="animate-fade-in space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary mb-4">
          <Sparkles className="h-3.5 w-3.5" />
          AI-Powered Builder
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Build New App</h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-lg mx-auto">
          Describe what you want to build and we'll assemble the right prompts, components, templates, and agents for your project.
        </p>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-2">
        {steps.map((step, i) => (
          <div key={step.id} className="flex items-center gap-2">
            <button
              onClick={() => {
                if (step.id < currentStep || (step.id === 2 && projectDesc.trim())) {
                  setCurrentStep(step.id);
                }
              }}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                currentStep === step.id
                  ? 'bg-primary text-primary-foreground'
                  : currentStep > step.id
                  ? 'bg-primary/10 text-primary'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {currentStep > step.id ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <step.icon className="h-3.5 w-3.5" />
              )}
              {step.label}
            </button>
            {i < steps.length - 1 && (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="rounded-xl border border-border bg-card p-6">
        {/* Step 1: Describe */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">Describe your project</h2>
              <p className="text-sm text-muted-foreground">Tell us what you want to build. The more detail, the better recommendations.</p>
            </div>
            <textarea
              value={projectDesc}
              onChange={(e) => setProjectDesc(e.target.value)}
              placeholder="e.g., I want to build a SaaS application for project management with team collaboration, real-time updates, and a dashboard with analytics..."
              rows={5}
              className="flex w-full rounded-lg border border-input bg-background px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y"
            />
            <div>
              <h3 className="text-sm font-medium mb-3">Or pick a project type</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {projectTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => {
                      setSelectedType(type.id);
                      if (!projectDesc) setProjectDesc(`I want to build a ${type.label.toLowerCase()}. ${type.description}.`);
                    }}
                    className={cn(
                      'flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all',
                      selectedType === type.id
                        ? 'border-primary bg-primary/5 glow-sm'
                        : 'border-border hover:border-primary/30 hover:shadow-sm'
                    )}
                  >
                    <type.icon className={cn('h-5 w-5', selectedType === type.id ? 'text-primary' : 'text-muted-foreground')} />
                    <div>
                      <p className="text-sm font-medium">{type.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{type.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setCurrentStep(2)}
                disabled={!projectDesc.trim()}
                className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Tech Stack */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">Select your tech stack</h2>
              <p className="text-sm text-muted-foreground">Choose the technologies you want to use. This helps us find the most relevant resources.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {techStacks.map((tech) => (
                <button
                  key={tech}
                  onClick={() => toggleTech(tech)}
                  className={cn(
                    'rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                    selectedTech.includes(tech)
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                >
                  {selectedTech.includes(tech) && <Check className="inline h-3 w-3 mr-1" />}
                  {tech}
                </button>
              ))}
            </div>
            <div className="flex justify-between">
              <button
                onClick={() => setCurrentStep(1)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Assemble */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">Ready to assemble</h2>
              <p className="text-sm text-muted-foreground">We'll analyze your requirements and find the best prompts, components, templates, and agents.</p>
            </div>

            <div className="rounded-lg bg-muted/50 border border-border p-4 space-y-2">
              <p className="text-sm font-medium">Project Summary</p>
              <p className="text-xs text-muted-foreground">{projectDesc}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedTech.map((tech) => (
                  <span key={tech} className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setCurrentStep(2)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                Back
              </button>
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    Assembling...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Plan
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Results */}
        {currentStep === 4 && generated && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">Your project plan is ready</h2>
              <p className="text-sm text-muted-foreground">Here are the recommended resources to build your project faster.</p>
            </div>

            {/* Recommended Prompts */}
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
                <MessageSquare className="h-4 w-4 text-blue-400" />
                Recommended Prompts
              </h3>
              <div className="space-y-2">
                {recommendedPrompts.map((prompt) => (
                  <div key={prompt.title} className="flex items-center justify-between rounded-lg border border-border p-3 hover:bg-accent/50 transition-colors">
                    <div>
                      <p className="text-sm font-medium">{prompt.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{prompt.category}</p>
                    </div>
                    <button className="rounded-lg bg-primary/10 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/20 transition-colors">
                      Use
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Components */}
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
                <Component className="h-4 w-4 text-amber-400" />
                Recommended Components
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {recommendedComponents.map((comp) => (
                  <div key={comp.name} className="flex items-center justify-between rounded-lg border border-border p-3 hover:bg-accent/50 transition-colors">
                    <div>
                      <p className="text-sm font-medium">{comp.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{comp.category}</p>
                    </div>
                    <button className="rounded-lg bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Templates */}
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
                <LayoutTemplate className="h-4 w-4 text-emerald-400" />
                Recommended Templates
              </h3>
              <div className="space-y-2">
                {recommendedTemplates.map((tmpl) => (
                  <div key={tmpl.name} className="flex items-center justify-between rounded-lg border border-border p-3 hover:bg-accent/50 transition-colors">
                    <div>
                      <p className="text-sm font-medium">{tmpl.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{tmpl.category}</p>
                    </div>
                    <button className="rounded-lg bg-primary/10 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/20 transition-colors">
                      Use
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => {
                  setCurrentStep(1);
                  setGenerated(false);
                }}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                Start Over
              </button>
              <button className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                <Zap className="h-4 w-4" />
                Start Building
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
