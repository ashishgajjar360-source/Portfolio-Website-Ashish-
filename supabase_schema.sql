-- ==============================================================================
-- Ashish Gajjar Portfolio - Supabase Database Schema & Initial Seed Data
-- ==============================================================================
-- Run this entire script in your Supabase Dashboard:
-- 1. Go to your Supabase project (https://supabase.com/dashboard)
-- 2. Open the SQL Editor (left sidebar)
-- 3. Click "New Query", paste this SQL, and click "Run"
-- ==============================================================================

-- 1. DROP EXISTING POLICIES & TABLES IF CLEAN RESET IS NEEDED (Optional, commented out)
-- DROP TABLE IF EXISTS public.projects CASCADE;
-- DROP TABLE IF EXISTS public.work_folders CASCADE;
-- DROP TABLE IF EXISTS public.posts CASCADE;

-- 2. CREATE PROJECTS TABLE (For Specific Work showcase, hero and sub-projects)
CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'Print Media',
  category TEXT NOT NULL,
  image TEXT,
  is_hero BOOLEAN NOT NULL DEFAULT false,
  aspect TEXT NOT NULL DEFAULT '16/9',
  col INTEGER NOT NULL DEFAULT 1,
  description TEXT DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. CREATE WORK FOLDERS TABLE (For Print Media and Digital Media axes on Work Page)
CREATE TABLE IF NOT EXISTS public.work_folders (
  id TEXT PRIMARY KEY,
  media_type TEXT NOT NULL, -- 'Print Media' or 'Digital Media'
  name TEXT NOT NULL,
  intro JSONB NOT NULL DEFAULT '[]'::jsonb,
  tagline TEXT NOT NULL DEFAULT '',
  order_num INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. CREATE POSTS TABLE (For Posts masonry feed and details)
CREATE TABLE IF NOT EXISTS public.posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  image TEXT,
  aspect TEXT NOT NULL DEFAULT '3/4',
  col INTEGER NOT NULL DEFAULT 1,
  date TEXT DEFAULT '',
  description TEXT DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- 6. CREATE ANONYMOUS / PUBLIC CRUD POLICIES (Read, Insert, Update, Delete)
DO $$
BEGIN
  -- Projects policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public read access on projects') THEN
    CREATE POLICY "Allow public read access on projects" ON public.projects FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public insert on projects') THEN
    CREATE POLICY "Allow public insert on projects" ON public.projects FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public update on projects') THEN
    CREATE POLICY "Allow public update on projects" ON public.projects FOR UPDATE USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public delete on projects') THEN
    CREATE POLICY "Allow public delete on projects" ON public.projects FOR DELETE USING (true);
  END IF;

  -- Work folders policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public read access on work_folders') THEN
    CREATE POLICY "Allow public read access on work_folders" ON public.work_folders FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public insert on work_folders') THEN
    CREATE POLICY "Allow public insert on work_folders" ON public.work_folders FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public update on work_folders') THEN
    CREATE POLICY "Allow public update on work_folders" ON public.work_folders FOR UPDATE USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public delete on work_folders') THEN
    CREATE POLICY "Allow public delete on work_folders" ON public.work_folders FOR DELETE USING (true);
  END IF;

  -- Posts policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public read access on posts') THEN
    CREATE POLICY "Allow public read access on posts" ON public.posts FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public insert on posts') THEN
    CREATE POLICY "Allow public insert on posts" ON public.posts FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public update on posts') THEN
    CREATE POLICY "Allow public update on posts" ON public.posts FOR UPDATE USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public delete on posts') THEN
    CREATE POLICY "Allow public delete on posts" ON public.posts FOR DELETE USING (true);
  END IF;
END $$;

-- 7. INITIAL SEED DATA FOR WORK FOLDERS (Print Media & Digital Media)
INSERT INTO public.work_folders (id, media_type, name, intro, tagline, order_num)
VALUES
  ('print-branding', 'Print Media', 'Branding', '["Print identity,", "brand guidelines,", "and paper crafts."]'::jsonb, 'Explore Print Branding', 1),
  ('print-packaging', 'Print Media', 'Packaging', '["Tactile materials,", "box structures,", "and eco packaging."]'::jsonb, 'Explore Packaging', 2),
  ('print-invitation', 'Print Media', 'Invitation Cards', '["Custom typography,", "foil press,", "and event cards."]'::jsonb, 'Explore Invitation Cards', 3),
  ('print-banners', 'Print Media', 'Advertisement Banners', '["Large format print,", "posters,", "and bill boards."]'::jsonb, 'Explore Print Banners', 4),
  ('digital-branding', 'Digital Media', 'Branding', '["Digital brand marks,", "color systems,", "and guidelines."]'::jsonb, 'Explore Digital Branding', 1),
  ('digital-iconography', 'Digital Media', 'Iconography', '["Custom icon sets,", "vector glyphs,", "and interface symbols."]'::jsonb, 'Explore Iconography', 2),
  ('digital-ui', 'Digital Media', 'UI Design', '["Web & mobile interfaces,", "design systems,", "and flow."]'::jsonb, 'Explore UI Design', 3),
  ('digital-illustrations', 'Digital Media', 'Illustrations', '["Digital artwork,", "concept art,", "and character forms."]'::jsonb, 'Explore Illustrations', 4),
  ('digital-thumbnails', 'Digital Media', 'Thumbnails', '["Cover art,", "high-CTR visuals,", "and media thumbs."]'::jsonb, 'Explore Thumbnails', 5),
  ('digital-graphics', 'Digital Media', 'Graphics', '["Social graphics,", "promotional visuals,", "and media."]'::jsonb, 'Explore Digital Graphics', 6),
  ('digital-videos', 'Digital Media', 'Videos', '["Motion design,", "video edits,", "and reel sequences."]'::jsonb, 'Explore Videos', 7)
ON CONFLICT (id) DO NOTHING;

-- 8. INITIAL SEED DATA FOR PROJECTS (Work items)
INSERT INTO public.projects (id, slug, title, media_type, category, image, is_hero, aspect, col, description, content)
VALUES
  ('Print Media/Branding/brand-identity-print', 'Print Media/Branding/brand-identity-print', 'Luxury Stationery & Print', 'Print Media', 'Branding', '/Images/Design Parliament.png', true, '16/9', 1, 'Premium tactile print branding and paper textures.', '# Luxury Stationery & Print\n\nA complete print identity system featuring foil stamping and custom embossing.'),
  ('Digital Media/Graphics/digital-banner-graphics', 'Digital Media/Graphics/digital-banner-graphics', 'Digital Campaign Graphics', 'Digital Media', 'Graphics', '/Images/Screenshot_20240517_220144_WhatsApp.jpg', false, '4/5', 1, 'High-impact social media campaign graphics.', '# Digital Campaign Graphics\n\nDynamic visual graphics engineered for multi-platform digital engagement.'),
  ('Digital Media/UI Design/mobile-app-ui', 'Digital Media/UI Design/mobile-app-ui', 'Modern Financial UI', 'Digital Media', 'UI Design', '/Images/posts.png', false, '3/4', 2, 'Sleek dark mode mobile application design.', '# Modern Financial UI\n\nA clean digital product interface exploring fluid micro-interactions and dark mode color palettes.'),
  ('Print Media/Invitation Cards/Chalse', 'Print Media/Invitation Cards/Chalse', 'Chalse', 'Print Media', 'Invitation Cards', NULL, false, '3/4', 1, 'Artwork translating everyday expression into typography.', '"ચાલશે" (Chalse) is more than just a Gujarati word — it reflects a familiar mindset. It''s the phrase people casually use when something is "good enough," often carrying a sense of comfort, laziness, or postponement. This artwork translates that everyday expression into typography by embedding meaning directly into its letterforms.\n\nThe first letter subtly incorporates a pair of crossed feet, symbolizing the relaxed posture of someone sitting back with the attitude of "It''ll do." Rather than simply writing the word, the typography illustrates the behavior it represents. Combined with vibrant colors and playful forms, the design captures the lighthearted yet relatable nature of this common Gujarati expression, transforming a spoken phrase into a visual narrative.'),
  ('Print Media/Packaging/box-packaging', 'Print Media/Packaging/box-packaging', 'Artisanal Packaging', 'Print Media', 'Packaging', '/Images/work.png', false, '3/4', 1, 'Sustainable tactile package design.', '# Artisanal Packaging\n\nMinimalist packaging crafted for artisanal products.')
ON CONFLICT (id) DO NOTHING;

-- 9. INITIAL SEED DATA FOR POSTS
INSERT INTO public.posts (id, slug, title, category, image, aspect, col, date, description, content)
VALUES
  ('Branding/Branding-1', 'Branding/Branding-1', 'Demo-1', 'Branding', '/Images/Screenshot_20240831_200422_Chrome.jpg', '3/4', 2, '2026-08-08', 'Demo-001', '### Demo-1'),
  ('Branding/branding-demo', 'Branding/branding-demo', 'Visual Identity System', 'Branding', '/Images/Design Parliament.png', '1/1', 2, '2026-08-07', 'Brand identity guidelines and logo craft.', '# Visual Identity System\n\nExploration of brand marks, typography guidelines, and color systems for modern identity systems.'),
  ('Edits/edits-demo', 'Edits/edits-demo', 'Motion & Color Grading', 'Edits', '/Screenshot_20240703_204206_Pinterest.jpg', '16/9', 1, '2026-08-07', 'Digital photo manipulation and cinematic edits.', '# Motion & Color Grading\n\nExperiments with mood lighting, color grading palettes, and digital photo retouching.'),
  ('Graphic/Demo-1', 'Graphic/Demo-1', 'Demo-2', 'Graphic', '/Images/Screenshot_20240517_220144_WhatsApp.jpg', '1/1', 1, '2026-08-08', 'Demo-002', '### Graphic demo'),
  ('Graphic/post-1', 'Graphic/post-1', 'Design & Exploration', 'Graphic', '/123.jpg', '3/4', 1, '2026-08-07', 'A showcase of graphic design exploration.', '# Design & Exploration\n\nWelcome to this post showcase.\n\nThis is a sample post created with Obsidian markdown format.'),
  ('Packaging/packaging-demo', 'Packaging/packaging-demo', 'Sustainable Packaging Concept', 'Packaging', '/Images/work.png', '3/4', 3, '2026-08-07', 'Eco-friendly materials and minimal package design.', '# Sustainable Packaging Concept\n\nProduct packaging design exploring tactile textures, minimal typography, and sustainable paper stocks.'),
  ('Photography/photography-demo', 'Photography/photography-demo', 'Street & Urban Moments', 'Photography', '/123.jpg', '3/4', 3, '2026-08-07', 'Capturing architecture and street photography.', '# Street & Urban Moments\n\nA collection of photography explorations capturing architectural light and shadow.'),
  ('Sketching/Post-001', 'Sketching/Post-001', 'Sketch-001', 'Sketching', '/Image/Screenshot_20240710_012253_Instagram.jpg', '3/4', 3, '2020-02-01', 'sketch 001 is uploaded', 'Hand-drawn sketches and conceptual studies.'),
  ('Sketching/sketching-demo', 'Sketching/sketching-demo', 'Character & Form Sketches', 'Sketching', '/Images/specific wrok.png', '4/5', 1, '2026-08-07', 'Raw ink and digital concept sketches.', '# Character & Form Sketches\n\nHand-drawn conceptual sketches focusing on proportions, silhouettes, and expression.'),
  ('Typography/post-2', 'Typography/post-2', 'Typography Showcase', 'Typography', '/Images/WhatsApp Image 2025-09-23 at 1.21.25 PM.jpeg', '3/4', 2, '2026-08-08', 'A showcase of typo exploration.', '# Typography Showcase\n\nTypography exploration post.'),
  ('Untitled', 'Untitled', 'Untitled Post', 'Graphic', NULL, '3/4', 3, '2026-08-09', 'Untitled exploration entry.', '# Untitled Exploration')
ON CONFLICT (id) DO NOTHING;
