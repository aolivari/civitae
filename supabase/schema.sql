-- ==========================================
-- VacaVibes PostgreSQL Schema for Supabase
-- ==========================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Trips Table
CREATE TABLE IF NOT EXISTS public.trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL DEFAULT auth.uid(),
    title TEXT NOT NULL,
    destination TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    days_count INT DEFAULT 1,
    cover_image TEXT,
    status TEXT DEFAULT 'planning',
    travelers_count INT DEFAULT 1,
    traveler_type TEXT DEFAULT 'Solo',
    budget_total NUMERIC DEFAULT 0,
    budget_spent NUMERIC DEFAULT 0,
    currency TEXT DEFAULT '€',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Itinerary Items Table
CREATE TABLE IF NOT EXISTS public.itinerary_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL DEFAULT auth.uid(),
    day_number INT NOT NULL DEFAULT 1,
    time TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    location TEXT,
    category TEXT DEFAULT 'activity',
    cost NUMERIC DEFAULT 0,
    completed BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Expenses Table
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL DEFAULT auth.uid(),
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    amount NUMERIC NOT NULL DEFAULT 0,
    date TEXT NOT NULL,
    paid_by TEXT DEFAULT 'Yo',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Packing Items Table
CREATE TABLE IF NOT EXISTS public.packing_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL DEFAULT auth.uid(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    packed BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS on all tables
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packing_items ENABLE ROW LEVEL SECURITY;

-- TRIPS POLICIES
CREATE POLICY "Users can select own trips" ON public.trips
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trips" ON public.trips
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trips" ON public.trips
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own trips" ON public.trips
    FOR DELETE USING (auth.uid() = user_id);

-- ITINERARY POLICIES
CREATE POLICY "Users can select own itinerary" ON public.itinerary_items
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own itinerary" ON public.itinerary_items
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own itinerary" ON public.itinerary_items
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own itinerary" ON public.itinerary_items
    FOR DELETE USING (auth.uid() = user_id);

-- EXPENSES POLICIES
CREATE POLICY "Users can select own expenses" ON public.expenses
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own expenses" ON public.expenses
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own expenses" ON public.expenses
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own expenses" ON public.expenses
    FOR DELETE USING (auth.uid() = user_id);

-- PACKING POLICIES
CREATE POLICY "Users can select own packing items" ON public.packing_items
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own packing items" ON public.packing_items
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own packing items" ON public.packing_items
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own packing items" ON public.packing_items
    FOR DELETE USING (auth.uid() = user_id);
