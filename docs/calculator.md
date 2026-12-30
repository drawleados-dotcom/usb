# Construction calculator

One engine, `src/lib/calculator/engine.ts`, validates and calculates every estimate. Manual and voice input both fill the same form and end at the same API.

## Voice input

1. `src/components/voice/use-recorder.ts` records up to 60 seconds in the browser. The microphone needs HTTPS, or localhost.
2. `transcribe` sends the audio to Google Gemini and saves the text. The audio isn't stored.
3. `extract` asks a language model for the details that were stated, then `src/lib/calculator/extract.ts` converts units, checks every value and maps it to the calculator inputs. The same request returns an English translation for the admin panel.
4. The visitor reviews, corrects and confirms. Only then is anything calculated.

## Visitor details

Before the first estimate on each page visit, a popup asks for the visitor's details. Its text and fields are set in the admin panel under Forms. It posts to `/api/leads` with `form: "calculator"`, which saves a lead and links it to the visitor's cookie. Each calculation then stores that `lead_id`.

## Adding voice elsewhere

To add voice to another calculator, reuse `use-recorder.ts` and `src/lib/voice/gemini.ts`, and write a schema, instructions and mapping like `extract.ts`.

## Environment variables

| Name | Needed | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | For voice | Without it the voice option is hidden. It appears within a few minutes of adding the key and restarting. |
| `VOICE_DAILY_LIMIT` | No | Recordings allowed per day for all visitors together. Default 200. |
| `VOICE_LANGUAGES` | No | Expected spoken languages, such as `en-IN,hi-IN`. Default `en-IN`. Used for the English option only. |
| `VOICE_TAMIL_MODELS` | No | Transcribe the Tamil / Tanglish option, because Google's list for the speech model has no Tamil as of December 2026. The second model is used when the first fails or takes over 20 seconds. Default `gemini-3.5-flash-lite,gemini-3.6-flash`. |
| `VOICE_TRANSCRIBE_MODEL` | No | Default `gemini-transcribe-1`. |
| `VOICE_EXTRACT_MODEL` | No | Default `gemini-3.5-flash-lite`. |

On Gemini's free tier Google may use what is sent to improve its products, and its terms ask for the paid tier when serving visitors in the EEA, UK or Switzerland. After moving to the paid tier, update the note in `voice-panel.tsx`.

## API

All paths start with `/api/calculator`. Requests from other websites get 403. Errors look like `{ "error": "message" }`. A private cookie, `usb_visitor`, links visitors to their own records.

| Request | Body | Answer |
| --- | --- | --- |
| `POST /transcribe` | Form data with `language` (`en` or `ta`) and `audio` (WebM, MP4, M4A, MP3, OGG or WAV, up to 3 MB) | `{ id, transcript }` |
| `POST /extract` | `{ id, text? }`, where `text` is an edited transcript | `{ id, transcript, text, extraction, understood }` |
| `POST /validate` | `{ input }` | `{ valid, errors, input? }` |
| `POST /calculations` | `{ input, expectedTotal?, voiceId? }` | 201 `{ id, createdAt, input, result }` |
| `GET /calculations` | | `{ calculations }`, the visitor's latest 20 |
| `GET /calculations/:id` | | The full record, for its own visitor only |

`input` is `{ plotArea, builtUpArea, parkingCars, floors, package, addons: [{ index, quantity }] }`. `builtUpArea` is per floor. `package` and `index` are positions in the lists set in the admin panel.

Status codes: 400 unreadable, 404 not found, 409 rates changed since the page opened, 413 recording too large, 415 audio format, 422 invalid or unclear input (with `errors` by field for calculations), 428 the visitor hasn’t sent their details yet, 429 too many requests, 502 speech service failed, 503 database failed.

## Database

Tables are created automatically in `site.db`.

- `voice_inputs`: each recording's original transcript, the edited text and the extracted values.
- `calculations`: one row per submitted calculation, never overwritten. It holds the input method, transcript, extracted values, what the visitor changed, confirmed inputs, units, the rates used, formula version, results and dates.

Raise `FORMULA_VERSION` in `src/lib/calculator/store.ts` whenever a formula changes.
