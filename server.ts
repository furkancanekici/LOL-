import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

app.post('/api/analyze-draft', async (req, res) => {
  try {
    const { allyTeam, enemyTeam, bans, userRole } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `You are an expert League of Legends draft analyst and coach.
    Current Draft State:
    - User's Role: ${userRole}
    - Allied Team: ${JSON.stringify(allyTeam)}
    - Enemy Team: ${JSON.stringify(enemyTeam)}
    - Bans: ${JSON.stringify(bans)}

    Based on the current meta, team synergy, and counter-picks, suggest the 3 best champions for the User's Role (${userRole}).
    If the enemy lane opponent is known, prioritize strong counter-picks. 
    If unknown, prioritize strong blind picks and synergy with the allied team.

    Return the result strictly as a JSON object with this schema:
    {
      "recommendations": [
        {
          "champion": "Champion Name",
          "reason": "Detailed explanation of why this is a good pick (counters, synergy, etc.)",
          "playstyle": "Brief 3-word description like 'Aggressive Lane Bully'"
        }
      ],
      "analysis": "A brief overall analysis of the draft so far, identifying win conditions or threats."
    }`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    if (response.text) {
      res.json(JSON.parse(response.text));
    } else {
      res.status(500).json({ error: 'Failed to generate analysis.' });
    }
  } catch (error) {
    console.error('Error analyzing draft:', error);
    res.status(500).json({ error: 'An error occurred during analysis.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
