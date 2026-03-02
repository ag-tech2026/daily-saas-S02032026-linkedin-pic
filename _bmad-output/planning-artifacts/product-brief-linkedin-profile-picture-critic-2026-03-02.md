---
stepsCompleted: [1,2,3,4,5]
date: 2026-03-02
---

# Product Brief: LinkedIn Profile Picture Critic

## Executive Summary

Micro-SaaS that analyzes LinkedIn profile photos using AI and provides professionalism scoring, lighting/background feedback, and improvement suggestions. Built on saas-boilerplate-v2 (Next.js 14 + BetterAuth + Neon + Pol

## 1. Problem & Solution

**Problem:** LinkedIn users lack objective feedback on their profile pictures. Bad photos hurt networking and job opportunities.
**Solution:** Upload headshot → AI evaluates professionalism, lighting, background, composition → returns score + actionable tips.
**Target Niche:** Job seekers, consultants, B2B professionals looking to improve personal brand.
**Monetization:** $5 per analysis or $20/month unlimited credits.

## 2. Key Features (MVP)

- Photo upload (drag & drop)
- AI analysis with structured JSON output:
  - `professionalismScore` (0-100)
  - `suggestions`: array of improvements
  - `lighting`, `background`, `composition` subscores
  - `summary` (2-3 sentence overall assessment)
- Credit-based purchases via Polar
- Analysis history (user dashboard)
- Admin view (protected)

## 3. User Personas

**Alex, 28, Software Engineer**
- Wants to look more professional for job hunt
- Willing to pay $5 one-time for quick feedback
- Uses LinkedIn daily

**Maya, 35, Independent Consultant**
- Needs strong personal brand to attract clients
- Will pay $20/month to iterate on headshots
- Photoshoot once per year

## 4. Success Metrics

- **Adoption:** 50 users in first month
- **Conversion:** 10% free → paid
- **Retention:** 40% monthly repeat (monthly subscribers)
- **Satisfaction:** avg rating ≥4.5/5 from in-app feedback

## 5. Technical Implementation (v2)

### Boilerplate Customization Points

1. **API Route Validation** (`src/app/api/ai/analyze/route.ts`)
   - Update Zod schema to match desired output fields
   - Example fields: `professionalismScore`, `suggestions`, `lighting`, `background`, `composition`, `summary`

2. **Frontend Prompt** (where analysis is triggered)
   - Set the prompt text sent to `/api/ai/analyze`
   - Should instruct OpenRouter vision model to evaluate LinkedIn profile photos
   - Prompt should include: scoring criteria, output format requirements

3. **Analysis Result Display** (`src/app/analysis/[id]/page.tsx` or dashboard)
   - Show score, suggestions, subscores
   - Highlight key improvements

4. **Landing Page Copy** (`src/app/page.tsx`)
   - Target LinkedIn professionals
   - Emphasize career impact of a great profile photo

5. **Polar Product Setup**
   - Create product: "Profile Picture Credits"
   - Pricing: $5 for 1 credit, $20 for unlimited monthly

### Database Schema (unchanged)
- `ai_analyses` table already exists (id, userId, imageUrl, prompt, status, result, creditsDeducted, etc.)
- No changes needed

### Environment Variables (same as boilerplate)
- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL` (e.g., `openai/gpt-4.1-mini` or `anthropic/claude-3.5-sonnet`)
- `POLAR_PRODUCT_ID`, `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET`
- `POSTGRES_URL`
- `BETTER_AUTH_SECRET`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `NEXT_PUBLIC_APP_URL` (production: `https://linkedin-pics.vercel.app`)

## 6. v2-Specific Notes

- **No domain folder needed** — prompt is dynamic and passed at runtime
- **Inngest function unchanged** — generic AI runner works for any prompt
- **Zod schema** in API route enforces output shape; must match prompt's JSON structure
- **Prompt design is key:** Write a detailed system prompt to ensure consistent scoring and suggestions

## 7. Implementation Checklist

- [ ] Create GitHub repo from boilerplate v2
- [ ] Add environment variables to `.env.local`
- [ ] Update `src/app/api/ai/analyze/route.ts` Zod schema for LinkedIn photo analysis
- [ ] Update landing page (`src/app/page.tsx`) for target niche
- [ ] Create/update analysis result display page (reuse dashboard or dedicated page)
- [ ] Configure Polar product and get product ID
- [ ] Test locally: `docker-compose up -d && pnpm db:migrate && pnpm dev`
- [ ] Deploy to Vercel, set env vars
- [ ] Set up Google OAuth redirect for production domain
- [ ] Set up Polar webhook → `/api/polar/webhook`
- [ ] Test end-to-end: upload photo → analysis → result

## 8. Prompt Template (to be refined)

```
You are a professional LinkedIn profile picture critic. Analyze the uploaded headshot and return JSON with:

{
  "professionalismScore": 0-100,
  "suggestions": [
    {"what": "...", "why": "...", "impact": "high/medium/low"}
  ],
  "lighting": {"score": 0-100, "notes": "..."},
  "background": {"score": 0-100, "notes": "..."},
  "composition": {"score": 0-100, "notes": "..."},
  "summary": "2-3 sentence overall assessment"
}

Be constructive, specific, and actionable. Focus on elements that affect perceived professionalism on LinkedIn.
```

## 9. Expected Build Time

~3 hours (mostly prompt engineering + UI tweaks)

---

**Next:** User should clone the GitHub repo, implement the above, and deploy.
