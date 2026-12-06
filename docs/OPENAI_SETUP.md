# How to get an OpenAI API key (for PolicyMatch)

PolicyMatch uses the key **only on the server** (`server/.env` → `OPENAI_API_KEY`) for:

- Match ranking explanations  
- “Explain this policy”  
- AI Policy Advisor chat  

Without a key, the app still works (heuristic match + fallback explain/chat messages).

## Steps

1. Create / sign in at [https://platform.openai.com](https://platform.openai.com)  
2. Open **API keys**: [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)  
3. Click **Create new secret key**, name it e.g. `policymatch-dev`, copy it once  
4. Add billing / credits if prompted (new accounts often need a small top-up)  
5. Put it in `server/.env`:

```env
OPENAI_API_KEY=sk-...
```

6. Restart the API (`npm run dev:server`)

## Safety

- Never commit the key or put it in the React client  
- Prefer a restricted project key if your org uses OpenAI projects  
- Rotate the key if it leaks  

## Cost tip

PolicyMatch defaults to `gpt-4o-mini` (cheap). Match = ~1 call; chat = more if you use tools.
