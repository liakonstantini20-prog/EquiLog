-- Supabase Schema for EquiLog

-- Enable pgcrypto for UUID generation if needed
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- USERS TABLE
CREATE TABLE public.users (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  display_name TEXT NOT NULL,
  discipline TEXT CHECK (discipline IN ('jumping', 'dressage', 'eventing', 'hacking')),
  experience_level TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced', 'professional')),
  timezone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- HORSES TABLE
CREATE TABLE public.horses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  breed TEXT,
  age INTEGER,
  color TEXT,
  gender TEXT CHECK (gender IN ('mare', 'gelding', 'stallion')),
  notes TEXT,
  photo_url TEXT,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- TRAINING SESSIONS TABLE
CREATE TABLE public.training_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  horse_id UUID REFERENCES public.horses(id) ON DELETE CASCADE NOT NULL,
  session_date DATE NOT NULL,
  duration_minutes INTEGER NOT NULL,
  discipline TEXT CHECK (discipline IN ('jumping', 'dressage', 'eventing', 'hacking')),
  location TEXT,
  horse_energy INTEGER CHECK (horse_energy BETWEEN 1 AND 5),
  rider_confidence INTEGER CHECK (rider_confidence BETWEEN 1 AND 5),
  notes TEXT,
  exercises TEXT[],
  issues TEXT[],
  weather TEXT,
  jump_max_height_cm INTEGER,
  jump_rounds INTEGER,
  pole_knocked BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- SETUP ROW LEVEL SECURITY (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.horses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_sessions ENABLE ROW LEVEL SECURITY;

-- POLICIES FOR USERS
CREATE POLICY "Users can view their own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

-- POLICIES FOR HORSES
CREATE POLICY "Users can view their own horses" ON public.horses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own horses" ON public.horses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own horses" ON public.horses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own horses" ON public.horses FOR DELETE USING (auth.uid() = user_id);

-- POLICIES FOR TRAINING SESSIONS
CREATE POLICY "Users can view their own sessions" ON public.training_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own sessions" ON public.training_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own sessions" ON public.training_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own sessions" ON public.training_sessions FOR DELETE USING (auth.uid() = user_id);

-- TRIGGERS to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_modtime BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_horses_modtime BEFORE UPDATE ON public.horses FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_sessions_modtime BEFORE UPDATE ON public.training_sessions FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

-- Function to handle new user registration from Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, display_name)
  VALUES (new.id, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to execute function on new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
