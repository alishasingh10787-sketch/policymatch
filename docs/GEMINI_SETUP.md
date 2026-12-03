# Google Gemini free tier — PolicyMatch

Use Gemini when OpenAI quota is exhausted. The server prefers **Gemini** if `GEMINI_API_KEY` is set; otherwise it falls back to `OPENAI_API_KEY`.

## 1. Get a free API key

1. Open [Google AI Studio](https://aistudio.google.com/apikey)  
2. Sign in with your Google account  
3. Click **Create API key** (create/select a Google Cloud project if asked)  
4. Copy the key (starts something like `AIza…`)

Free tier usually includes generous daily limits on Flash models. Exact quotas change — check the AI Studio usage panel.

## 2. Put it in `server/.env`

```env
GEMINI_API_KEY=AIza...your_key...
GEMINI_MODEL=gemini-3.6-flash
# Optional safety caps (defaults shown)
AI_DAILY_LIMIT_PER_USER=15
AI_ENABLED=true
```

Leave `OPENAI_API_KEY` empty if you are not using OpenAI.

If you see **503 high demand** on `gemini-3.8-flash`, the server automatically retries, then tries `gemini-3.6-flash` → `gemini-3.5-flash-lite` → `gemini-2.5-flash-lite`, then OpenAI if configured. You can also set a quieter primary:

```env
GEMINI_MODEL=gemini-3.6-flash
```

## 3. Restart the API

```bash
npm run dev:server
```

Then try **Match**, **Explain this policy**, or **AI advisor**.

## Abuse limits (built into PolicyMatch)

- AI keys stay **server-side only**  
- Express rate limits on `/api/match`, `/api/ai`, `/api/chat`  
- **Per-user daily AI call cap** (`AI_DAILY_LIMIT_PER_USER`, default 15)  
- Flash model by default (`gemini-3.6-flash`); retries + model fallbacks on 503  
- If the cap is hit, the app falls back to heuristic / offline messages  

## Safety tips

- Never commit `.env` or paste the key into the React client  
- Don’t publish the key in GitHub Issues/screenshots  
- If the key leaks, delete it in AI Studio and create a new one  
