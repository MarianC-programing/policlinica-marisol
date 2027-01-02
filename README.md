# Marisol Demo Polyclinic

A fictional clinic website that is also an agent network running in the visitor's browser.
Ask for a visit, confirm it yourself, and let the clinic consult a separate lab website only
when you allow it. Built for the Open Agentic Web Challenge.

**All data is invented. This is not a real clinic and gives no medical advice.**

- Live clinic: https://marianc-programing.github.io/policlinica-marisol/
- Partner site (sample lab): https://relaxed-croquembouche-1e26ee.netlify.app

## What it does

- Shows free times and fees, with a normal booking form.
- A reception agent reads the same schedule the page shows.
- A booking agent books or cancels, only after the visitor confirms.
- With the visitor's permission, it asks Sample Lab (another origin, with its own agent)
  how to prepare for a test.

## Try it

1. Open the live clinic.
2. In "AI model settings", connect OpenRouter or paste a key. The default model is free
   and rate limited.
3. Ask: `How do I prepare for a lipid panel, what does it cost, and when is the next free lab time?`
4. Allow the request to Sample Lab.

Use an invented name.

## How it works

```
Booking form --------------+
                           +--> app.js (schedule and bookings, in memory)
Agents --> website actions-+
Reception agent --> Sample Lab (only after consent)
```

| File | Purpose |
| --- | --- |
| `index.html`, `styles.css`, `ui.js` | Page and booking interface |
| `app.js`, `data.js` | Booking rules and invented data |
| `site-actions.js` | Actions the agents can call |
| `marisol_clinic.hocon` | Agent network source; `*.network.json` is generated from it |
| `agent-manifest.json` | Networks, model router and allowed partner origins |
| `runtime/` | Browser runtime from cognizant-ai-labs/agentic-web |

## Run locally

```bash
git clone -b site https://github.com/MarianC-programing/policlinica-marisol.git
cd policlinica-marisol
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080. The page still talks to the hosted sample lab.

## Privacy

- There is no application server or database. Bookings live in memory until you reload.
- Chat text, the schedule and booking times go to the model provider you choose. Names
  saved with bookings are not sent back to it, but anything you type is.
- The free default model logs prompts. Do not enter real names or health details.
- Sample Lab receives only the question you approve, never your model key.
- Your key stays in your browser storage. Remove it with "Delete setup".

A real clinic would need a secured server, express consent and a provider that does not
retain prompts.

## Limits

Demo only: no accounts, no persistence, no independent security review. Free models can be
slow, rate limited or wrong.

## Credits

The agent runtime comes from
[cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web); see
`runtime/LICENSE.txt`. The only change to it is the default free model.
