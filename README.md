# Vesta — AI Intake for Solo US Attorneys

> A hackathon demo. Built in one weekend with Next.js 15, Gemini 2.0 Flash, and a lot of espresso.

## What this is

Vesta is an AI-powered intake widget that solo attorneys in the US embed on their websites. When a prospective client arrives after-hours, Vesta engages them in a calm, adaptive conversation, surfaces contextual credibility about the attorney, reserves a morning consultation slot, and produces a structured briefing the attorney reads on their phone the next morning.

**The problem we're solving:** US solo attorneys lose after-hours inquiries to competitors who respond faster. Sources to discuss in the pitch: Clio Legal Trends Report 2024, FindLaw, Martindale-Avvo.

## Live demo

→ [vesta-demo-eight.vercel.app](https://vesta-demo-eight.vercel.app)

Two routes to try:

- `/` — the attorney's landing page, Sarah's POV
- `/lawyer/dashboard` — Daniel's morning briefing, the attorney's POV

Click "Demo reset" on the dashboard to start over.

## How it works

```text
Client lands on Daniel's site -> clicks "Speak with Daniel"
   ↓
Conversational intake widget (Gemini 2.0 Flash, streamed into the UI)
   - Adaptive questions, each one depends on the previous answer
   - Contextual trust signals
   - Soft urgency: reserved 9 AM slot
   ↓
On wrap-up: second Gemini call generates the lawyer briefing
   - Headline + urgency
   - 3-paragraph narrative
   - 3 suggested opening questions
   - Statute/charge chips
   ↓
Client sees confirmation. Lawyer sees briefing in the morning.
```

## Stack

- Next.js 15 (App Router, Turbopack)
- TypeScript (strict)
- Tailwind CSS v4
- shadcn/ui primitives
- @google/genai (Gemini 2.0 Flash)
- Zustand + localStorage
- Framer Motion
- Zod
- Deployed on Vercel

## Running locally

```bash
# 1. Clone
git clone https://github.com/seredyuk2077/vesta-demo.git
cd vesta-demo

# 2. Install
npm install

# 3. Add your Gemini API key
cp .env.example .env.local
# Edit .env.local — get a key at https://aistudio.google.com/apikey

# 4. Run
npm run dev

# 5. Open http://localhost:3000
```

The app includes graceful fallbacks, so the demo still runs without a Gemini key, but the adaptive AI experience needs `GEMINI_API_KEY`.

## Demo script

"Solo attorneys in the US lose after-hours inquiries because no one answers when clients are scared and ready to hire. Sarah's brother was just arrested at 9 PM. She finds Daniel's site. Watch."

Click "Speak with Daniel" and type:

```text
my brother was arrested for DUI tonight and the police found something in the trunk
```

"Notice the next question. It did not come from a script. Gemini read what Sarah said and asked exactly what Daniel would want to know. And the trust signal appears in context, so Sarah feels this lawyer has seen situations like hers."

Answer two or three more questions, reach the slot reservation, then confirm the phone number.

"Sarah goes to bed knowing she has a 9 AM appointment. She does not call three other firms. Now it is 7:43 AM on Daniel's phone."

Switch to `/lawyer/dashboard`.

"Headline, urgency, three-paragraph briefing, opening questions, statute references. Daniel walks into the 9 AM meeting prepared. Sarah hires him."

This is Vesta. It embeds on any solo attorney's site in minutes and turns a late-night panic into a lawyer-ready morning consultation.

## Architecture notes

The client flow is stored in Zustand and persisted to localStorage under a session id generated when the CTA is clicked. API routes keep `GEMINI_API_KEY` server-side only. `/api/next-question` generates structured JSON, then streams the resulting trust signal and question into the UI as server-sent events. `/api/lawyer-briefing` produces the attorney-facing summary from the same exchange history.

The prompts explicitly prevent legal advice, outcome predictions, or claims that an attorney-client relationship has formed. The assistant collects facts, builds calm urgency, and escalates the matter into a confirmed consultation.

## Team

Built for a hackathon by the Vesta team.

## License

MIT.
