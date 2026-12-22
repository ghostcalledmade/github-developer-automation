/* global process, console */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';

const app = express();
const port = Number(process.env.PORT || 4000);
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'gda-api', time: new Date().toISOString() }));

app.post('/api/assistant', async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (!prompt || prompt.length > 4000) return res.status(400).json({ error: 'Prompt must be 1–4000 characters.' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'AI assistant is not configured. Add OPENAI_API_KEY on the server.' });
  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      instructions: 'You are a developer productivity assistant. Give safe, concise engineering guidance. Never claim to execute code or deploy.',
      input: prompt,
      max_output_tokens: 700
    });
    res.json({ answer: response.output_text || 'No response generated.' });
  } catch (error) {
    console.error('AI request failed:', error.message);
    res.status(502).json({ error: 'AI service request failed.' });
  }
});

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.listen(port, () => console.log(`API listening on ${port}`));
