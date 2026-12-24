# EMEA Deal War Room

**Pre-air error tracking applied to EMEA enterprise deals: blocking unverified claims before they leave the room.**

Unofficial prototype by Paul Fanning. Not an OpenAI product and not endorsed by OpenAI.

The link opens on a finished deal. Switch the opening move to see what each one does, play the manager's debrief, or type your own line and see whether it survives.

## Run

```bash
npm install
npm run dev
```

The three sample deals and gate 1 work without a key. Analysing your own deal, and gate 2, need `OPENAI_API_KEY` (copy `.env.example` to `.env.local`).

## Deploy

Push to GitHub, import the repository in Vercel, and add `OPENAI_API_KEY` and `OPENAI_MODEL`. The link is public, so use a separate OpenAI project with a hard monthly spend limit. The in-app limits are held in memory per server instance and are not a spending control.

## Dual-gate firewall

| | Gate 1: rules | Gate 2: meaning |
| --- | --- | --- |
| How | Fixed phrase patterns in `lib/firewall.ts` | Separate structured-output call in `lib/semantic-gate.ts` |
| Good at | Instant, repeatable, auditable | Implied commitments, such as "we can make the number work" |
| Weak at | Unusual wording | Can misjudge, and is not repeatable word for word |

Either gate can block. Neither can write a proof point: proof text is read from the registry by ID. If gate 2 fails on a live deal, the model's winning move and Slack prompt are replaced with safe defaults.

The sample deals were written by hand and have only been through gate 1, which the screen says.

## Limits

- Gate 2 has not been measured against a labelled test set. That is the next step before anyone relies on it.
- The momentum bar shows a state, not a measurement.
- Live voice notes need transcribing first.
- Registry sources were checked on 24 December 2026. Recheck them before relying on them.

## Credits

Debrief audio in `public/audio` is AI-generated with Kokoro-82M (Apache 2.0). The explainer narration is AI-generated with Kyutai Pocket TTS (CC BY 4.0). Transcripts are in `lib/scenarios.ts`. Fonts are Inter and JetBrains Mono, loaded with `next/font/google`, so the build needs internet access.
