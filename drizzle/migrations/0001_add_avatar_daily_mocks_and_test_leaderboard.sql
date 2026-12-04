ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

CREATE TABLE IF NOT EXISTS public.daily_mock_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_slug TEXT NOT NULL,
  stage_code TEXT NOT NULL,
  test_number INTEGER NOT NULL CHECK (test_number BETWEEN 1 AND 10),
  test_date DATE NOT NULL DEFAULT CURRENT_DATE,
  title TEXT NOT NULL,
  total_questions INTEGER NOT NULL DEFAULT 100,
  max_marks NUMERIC NOT NULL DEFAULT 200,
  duration_minutes INTEGER NOT NULL DEFAULT 120,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (exam_slug, stage_code, test_number, test_date)
);

GRANT SELECT ON public.daily_mock_tests TO authenticated, anon;
GRANT ALL ON public.daily_mock_tests TO service_role;

ALTER TABLE public.daily_mock_tests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view daily mock tests"
  ON public.daily_mock_tests FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE TABLE IF NOT EXISTS public.mock_test_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_key TEXT NOT NULL,
  exam_slug TEXT NOT NULL,
  stage_code TEXT NOT NULL,
  test_number INTEGER NOT NULL DEFAULT 1,
  test_date DATE NOT NULL DEFAULT CURRENT_DATE,
  user_id UUID NOT NULL,
  student_name TEXT NOT NULL,
  avatar_url TEXT,
  score NUMERIC NOT NULL,
  max_marks NUMERIC NOT NULL,
  accuracy NUMERIC NOT NULL DEFAULT 0,
  rushed_wrong_count INTEGER NOT NULL DEFAULT 0,
  weak_topic TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS mock_test_submissions_test_key_score_idx
  ON public.mock_test_submissions (test_key, score DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.mock_test_submissions TO authenticated;
GRANT ALL ON public.mock_test_submissions TO service_role;

ALTER TABLE public.mock_test_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view test leaderboard submissions"
  ON public.mock_test_submissions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own test submission"
  ON public.mock_test_submissions FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own test submission"
  ON public.mock_test_submissions FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own test submission"
  ON public.mock_test_submissions FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Authenticated users can view avatars"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );