CREATE TABLE IF NOT EXISTS public.quotations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid() NOT NULL,
    quotation_date DATE NOT NULL,
    company_name TEXT NOT NULL,
    address TEXT NOT NULL DEFAULT '',
    payment_days INTEGER NOT NULL CHECK (payment_days > 0),
    items JSONB NOT NULL CHECK (jsonb_typeof(items) = 'array'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS quotations_user_created_at_idx
    ON public.quotations (user_id, created_at DESC);

ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own quotations" ON public.quotations;
CREATE POLICY "Users can view their own quotations"
    ON public.quotations FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own quotations" ON public.quotations;
CREATE POLICY "Users can insert their own quotations"
    ON public.quotations FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own quotations" ON public.quotations;
CREATE POLICY "Users can update their own quotations"
    ON public.quotations FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own quotations" ON public.quotations;
CREATE POLICY "Users can delete their own quotations"
    ON public.quotations FOR DELETE USING (auth.uid() = user_id);
