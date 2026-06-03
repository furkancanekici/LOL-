import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

app.post('/api/player-profile', async (req, res) => {
  try {
    const { riotId, role } = req.body;
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `You are a League of Legends stats API. The user requested data for Riot ID: ${riotId} playing role: ${role}.
    Generate a realistic, simulated player profile for this user. 
    Return a JSON object with:
    {
      "summonerName": "${riotId}",
      "tier": "A realistic rank (e.g. Emerald II, Gold I)",
      "topChampions": [
        { "name": "Champion Name", "winRate": "56%", "matches": 120, "masteryPoints": "450k" },
        { "name": "Champion Name", "winRate": "52%", "matches": 85, "masteryPoints": "200k" },
        { "name": "Champion Name", "winRate": "49%", "matches": 50, "masteryPoints": "150k" }
      ]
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
      res.status(500).json({ error: 'Failed to fetch player profile.' });
    }

  } catch (error) {
     console.error('Error fetching profile:', error);
     res.status(500).json({ error: 'Error fetching profile.' });
  }
});

app.post('/api/analyze-draft', async (req, res) => {
  try {
    const { allyTeam, enemyTeam, bans, userRole, playerProfile } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `You are an expert League of Legends draft analyst and coach, with access to real-time meta data.
    Current Draft State:
    - User's Role: ${userRole}
    - Allied Team: ${JSON.stringify(allyTeam)}
    - Enemy Team: ${JSON.stringify(enemyTeam)}
    - Bans: ${JSON.stringify(bans)}
    - User's Profile (if available): ${JSON.stringify(playerProfile)}

    Instructions:
    1. Some picks may be null (unknown). If the enemy lane opponent is known, prioritize strong counter-picks and explain how it counters.
    2. If the enemy lane opponent is UNKNOWN (blind pick), prioritize safe blind picks, strong synergy with known allied champions, and low vulnerability to known enemy champions.
    3. Take into account the User's Profile. If they have high mastery/win rate on certain champions in their profile, heavily skew recommendations towards those champions, as comfort > meta.
    4. Provide expected matchup win rates for these specific draft matchups based on the current meta.

    Return the result strictly as a JSON object with this schema:
    {
      "recommendations": [
        {
          "champion": "Champion Name",
          "reason": "Detailed explanation. Mention comfort/mastery if from profile, or synergy/counter and lack of info if opponent is blind.",
          "playstyle": "Brief 3-word description",
          "matchupWinRate": "e.g. 54.2%"
        }
      ],
      "analysis": "A brief overall analysis of the draft so far, identifying win conditions, threats, and considering how the unknown picks impact the draft."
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
