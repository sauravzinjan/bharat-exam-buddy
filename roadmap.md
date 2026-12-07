# SZ TestGuru AI — Active Roadmap

- [x] Circular gold-and-black logo cropped, uploaded to Lovable Assets, and full-bleed PWA icons + favicon updated
- [x] Royal Black & Gold theme (`src/styles.css`), 100% Free badge, and mandatory center-logo login gate (`AuthGateCard`) + `StudentAvatar`
- [x] Database migration: `profiles.avatar_url`, `daily_mock_tests`, `mock_test_submissions`, private `avatars` bucket + RLS
- [ ] Exam Catalog + GS Prelims (100 Qs, 200 Marks, +2, -0.66, 120 min) & CSAT Paper-2 (80 Qs, 200 Marks, +2.5, -0.83, 120 min)
- [ ] Reliable 4-batch AI generation (25 Qs × 4 for GS 100 Qs; 20 Qs × 4 for CSAT 80 Qs) with smooth progress bar + Official Book Proof
- [ ] Updated `/auth` profile photo upload, Home dashboard (6 Exam Boxes, remove old global leaderboard), Dedicated Exam Detail page (`/exams/$slug`) with stages, Mains photo/text check, Last 5 Years Toppers, Daily 10 Mock Tests
- [ ] Daily background scheduler (`/api/public/jobs/refresh-daily-mocks` + `create_http_schedule`)
- [ ] Polished CBT Mock Test UI (`/mock-test`) with 1–100 / 1–80 palette, Next/Previous, live 2-hour timer, exact scorecard (Attempted, Correct, Wrong, Negative Marks, Final Net Score), Official Book Proof, Mistake DNA, and Test-Specific Photo Rank Card + Share Result
- [ ] Official Book Proof in `/chat` AI Exam Teacher
- [ ] Verify build OK and commit changes
## Current request — mock paper reliability
- [ ] Diagnose mock generation using server and gateway logs
- [ ] Sequential 15-question batches with a 2-second gap, GS 100 / CSAT 80, first-batch start
- [ ] Validated persistent question bank and exam/stage-matched fallback without repeated fake questions
- [ ] Run regression tests and authenticated mock flow; inspect build signal and commit
