/*
  # ForgeDev Studio - Core Database Schema

  1. New Tables
    - `profiles` - User profiles extending auth.users
      - `id` (uuid, PK, references auth.users)
      - `email` (text, unique)
      - `full_name` (text)
      - `avatar_url` (text)
      - `role` (text, default 'user')
      - `forge_apps` (text[] - which forge apps they use)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `collections` - User collections/folders for organizing items
      - `id` (uuid, PK)
      - `user_id` (uuid, references profiles)
      - `name` (text)
      - `description` (text)
      - `icon` (text)
      - `color` (text)
      - `parent_id` (uuid, self-referential)
      - `sort_order` (int)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `prompts` - AI Prompt Library
      - `id` (uuid, PK)
      - `user_id` (uuid, references profiles)
      - `collection_id` (uuid, references collections, nullable)
      - `title` (text)
      - `content` (text)
      - `category` (text) - system, lovable, claude, uiux, backend, debugging, architecture, etc.
      - `variables` (jsonb) - {{variable_name}} definitions
      - `tags` (text[])
      - `tech_stack` (text[])
      - `difficulty` (text) - beginner, intermediate, advanced
      - `is_public` (boolean, default false)
      - `is_favorite` (boolean, default false)
      - `usage_count` (int, default 0)
      - `version` (int, default 1)
      - `parent_id` (uuid, self-referential for versioning)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `agents` - AI Agent configurations
      - `id` (uuid, PK)
      - `user_id` (uuid, references profiles)
      - `collection_id` (uuid, references collections, nullable)
      - `name` (text)
      - `description` (text)
      - `system_prompt` (text)
      - `personality` (text)
      - `tools` (jsonb) - available tools config
      - `memory_config` (jsonb) - memory settings
      - `knowledge_base` (jsonb) - attached knowledge
      - `model` (text) - gpt-4, claude-3, etc.
      - `temperature` (float, default 0.7)
      - `tags` (text[])
      - `is_public` (boolean, default false)
      - `is_favorite` (boolean, default false)
      - `usage_count` (int, default 0)
      - `chained_agents` (uuid[]) - IDs of agents to chain
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `components` - UI Component Vault
      - `id` (uuid, PK)
      - `user_id` (uuid, references profiles)
      - `collection_id` (uuid, references collections, nullable)
      - `name` (text)
      - `description` (text)
      - `code` (text)
      - `language` (text) - typescript, javascript, etc.
      - `framework` (text) - react, next.js, etc.
      - `category` (text) - button, modal, dashboard, form, animation, etc.
      - `tags` (text[])
      - `dependencies` (jsonb) - required packages
      - `props_schema` (jsonb) - props definition
      - `preview_url` (text, nullable)
      - `is_public` (boolean, default false)
      - `is_favorite` (boolean, default false)
      - `usage_count` (int, default 0)
      - `version` (int, default 1)
      - `parent_id` (uuid, self-referential for versioning)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `templates` - Full Project Templates
      - `id` (uuid, PK)
      - `user_id` (uuid, references profiles)
      - `collection_id` (uuid, references collections, nullable)
      - `name` (text)
      - `description` (text)
      - `category` (text) - saas, dashboard, ecommerce, ai_app, multi_tenant, etc.
      - `tech_stack` (text[])
      - `folder_structure` (jsonb)
      - `files` (jsonb) - template files content
      - `architecture_diagram` (text, nullable)
      - `tags` (text[])
      - `is_public` (boolean, default false)
      - `is_favorite` (boolean, default false)
      - `usage_count` (int, default 0)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `snippets` - Code Snippets & Tools
      - `id` (uuid, PK)
      - `user_id` (uuid, references profiles)
      - `collection_id` (uuid, references collections, nullable)
      - `title` (text)
      - `content` (text)
      - `language` (text)
      - `category` (text) - frontend, backend, script, sql, docker, config, best_practice, checklist
      - `tags` (text[])
      - `is_public` (boolean, default false)
      - `is_favorite` (boolean, default false)
      - `usage_count` (int, default 0)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `comments` - Comments on any item
      - `id` (uuid, PK)
      - `user_id` (uuid, references profiles)
      - `item_type` (text) - prompt, agent, component, template, snippet
      - `item_id` (uuid)
      - `content` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `item_favorites` - Favorites tracking
      - `id` (uuid, PK)
      - `user_id` (uuid, references profiles)
      - `item_type` (text)
      - `item_id` (uuid)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on ALL tables
    - Users can only CRUD their own data
    - Public items are readable by all authenticated users
    - Comments are readable by anyone who can read the item

  3. Important Notes
    - All tables use uuid primary keys with gen_random_uuid()
    - Timestamps default to now()
    - Usage counts default to 0
    - Version tracking for prompts and components
    - Self-referential parent_id for collections (folders) and versioning
*/

-- Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text DEFAULT '',
  avatar_url text DEFAULT '',
  role text DEFAULT 'user',
  forge_apps text[] DEFAULT ARRAY[]::text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Collections
CREATE TABLE IF NOT EXISTS collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT 'folder',
  color text DEFAULT '',
  parent_id uuid REFERENCES collections(id) ON DELETE SET NULL,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE collections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own collections"
  ON collections FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own collections"
  ON collections FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own collections"
  ON collections FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own collections"
  ON collections FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Prompts
CREATE TABLE IF NOT EXISTS prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES collections(id) ON DELETE SET NULL,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  category text DEFAULT 'general',
  variables jsonb DEFAULT '[]'::jsonb,
  tags text[] DEFAULT ARRAY[]::text[],
  tech_stack text[] DEFAULT ARRAY[]::text[],
  difficulty text DEFAULT 'intermediate',
  is_public boolean DEFAULT false,
  is_favorite boolean DEFAULT false,
  usage_count int DEFAULT 0,
  version int DEFAULT 1,
  parent_id uuid REFERENCES prompts(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own or public prompts"
  ON prompts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Users can create own prompts"
  ON prompts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own prompts"
  ON prompts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own prompts"
  ON prompts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Agents
CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES collections(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text DEFAULT '',
  system_prompt text DEFAULT '',
  personality text DEFAULT '',
  tools jsonb DEFAULT '[]'::jsonb,
  memory_config jsonb DEFAULT '{}'::jsonb,
  knowledge_base jsonb DEFAULT '[]'::jsonb,
  model text DEFAULT 'gpt-4',
  temperature float DEFAULT 0.7,
  tags text[] DEFAULT ARRAY[]::text[],
  is_public boolean DEFAULT false,
  is_favorite boolean DEFAULT false,
  usage_count int DEFAULT 0,
  chained_agents uuid[] DEFAULT ARRAY[]::uuid[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE agents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own or public agents"
  ON agents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Users can create own agents"
  ON agents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own agents"
  ON agents FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own agents"
  ON agents FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Components
CREATE TABLE IF NOT EXISTS components (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES collections(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text DEFAULT '',
  code text NOT NULL DEFAULT '',
  language text DEFAULT 'typescript',
  framework text DEFAULT 'react',
  category text DEFAULT 'general',
  tags text[] DEFAULT ARRAY[]::text[],
  dependencies jsonb DEFAULT '[]'::jsonb,
  props_schema jsonb DEFAULT '[]'::jsonb,
  preview_url text,
  is_public boolean DEFAULT false,
  is_favorite boolean DEFAULT false,
  usage_count int DEFAULT 0,
  version int DEFAULT 1,
  parent_id uuid REFERENCES components(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE components ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own or public components"
  ON components FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Users can create own components"
  ON components FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own components"
  ON components FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own components"
  ON components FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Templates
CREATE TABLE IF NOT EXISTS templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES collections(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text DEFAULT '',
  category text DEFAULT 'general',
  tech_stack text[] DEFAULT ARRAY[]::text[],
  folder_structure jsonb DEFAULT '{}'::jsonb,
  files jsonb DEFAULT '[]'::jsonb,
  architecture_diagram text,
  tags text[] DEFAULT ARRAY[]::text[],
  is_public boolean DEFAULT false,
  is_favorite boolean DEFAULT false,
  usage_count int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own or public templates"
  ON templates FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Users can create own templates"
  ON templates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own templates"
  ON templates FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own templates"
  ON templates FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Snippets
CREATE TABLE IF NOT EXISTS snippets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES collections(id) ON DELETE SET NULL,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  language text DEFAULT 'typescript',
  category text DEFAULT 'general',
  tags text[] DEFAULT ARRAY[]::text[],
  is_public boolean DEFAULT false,
  is_favorite boolean DEFAULT false,
  usage_count int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE snippets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own or public snippets"
  ON snippets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Users can create own snippets"
  ON snippets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own snippets"
  ON snippets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own snippets"
  ON snippets FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Comments
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_type text NOT NULL,
  item_id uuid NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read comments on items they can access"
  ON comments FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM prompts WHERE prompts.id = comments.item_id AND (prompts.user_id = auth.uid() OR prompts.is_public = true)
    )
    OR EXISTS (
      SELECT 1 FROM agents WHERE agents.id = comments.item_id AND (agents.user_id = auth.uid() OR agents.is_public = true)
    )
    OR EXISTS (
      SELECT 1 FROM components WHERE components.id = comments.item_id AND (components.user_id = auth.uid() OR components.is_public = true)
    )
    OR EXISTS (
      SELECT 1 FROM templates WHERE templates.id = comments.item_id AND (templates.user_id = auth.uid() OR templates.is_public = true)
    )
    OR EXISTS (
      SELECT 1 FROM snippets WHERE snippets.id = comments.item_id AND (snippets.user_id = auth.uid() OR snippets.is_public = true)
    )
  );

CREATE POLICY "Users can create comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON comments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Item Favorites
CREATE TABLE IF NOT EXISTS item_favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_type text NOT NULL,
  item_id uuid NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, item_type, item_id)
);

ALTER TABLE item_favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own favorites"
  ON item_favorites FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own favorites"
  ON item_favorites FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own favorites"
  ON item_favorites FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_prompts_user_id ON prompts(user_id);
CREATE INDEX IF NOT EXISTS idx_prompts_category ON prompts(category);
CREATE INDEX IF NOT EXISTS idx_prompts_public ON prompts(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_agents_user_id ON agents(user_id);
CREATE INDEX IF NOT EXISTS idx_components_user_id ON components(user_id);
CREATE INDEX IF NOT EXISTS idx_components_category ON components(category);
CREATE INDEX IF NOT EXISTS idx_templates_user_id ON templates(user_id);
CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category);
CREATE INDEX IF NOT EXISTS idx_snippets_user_id ON snippets(user_id);
CREATE INDEX IF NOT EXISTS idx_snippets_category ON snippets(category);
CREATE INDEX IF NOT EXISTS idx_collections_user_id ON collections(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_item ON comments(item_type, item_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON item_favorites(user_id, item_type);

-- Function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
