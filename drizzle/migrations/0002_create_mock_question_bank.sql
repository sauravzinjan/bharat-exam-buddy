CREATE TABLE public.question_bank (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 exam_code text NOT NULL,
 stage_code text NOT NULL,
 fingerprint text NOT NULL,
 question jsonb NOT NULL,
 source text NOT NULL DEFAULT 'ai',
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (exam_code, stage_code, fingerprint)
);
GRANT SELECT ON public.question_bank TO anon, authenticated;
GRANT ALL ON public.question_bank TO service_role;
ALTER TABLE public.question_bank ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can read practice questions" ON public.question_bank FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX question_bank_exam_stage_created_idx ON public.question_bank (exam_code, stage_code, created_at DESC);
COMMENT ON TABLE public.question_bank IS 'Public practice material. AI-generated practice is not a verified official PYQ. Writes only from trusted generation after authentication and validation.';