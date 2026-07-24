import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API route for AI Weather Recommendations powered by Gemini
app.post('/api/weather/ai-insights', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'Gemini API key is not configured. Please set GEMINI_API_KEY in secrets.',
      });
    }

    const { location, current, daily } = req.body;

    if (!location || !current) {
      return res.status(400).json({ error: 'Missing weather payload in request body' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `
Analyze the following weather forecast for ${location.name}, ${location.country}:
- Current Temperature: ${current.temp}°C (Feels like ${current.feelsLike}°C)
- Weather Condition: ${current.conditionText}
- High / Low Today: ${current.tempHigh}°C / ${current.tempLow}°C
- Humidity: ${current.humidity}%
- Wind Speed: ${current.windSpeed} km/h
- UV Index: ${current.uvIndex}
- Precipitation/Rain Chance: ${current.precipitation || 0} mm
- Upcoming 3-day forecast high/low: ${daily?.slice(0, 3).map((d: any) => `${d.dayName}: ${d.tempMax}°C/${d.tempMin}°C (${d.conditionText})`).join(', ')}

Provide actionable, intelligent AI weather recommendations for the user today.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are an expert meteorological AI advisor. Provide clear, direct, practical, and highly engaging weather lifestyle recommendations. Tone should be friendly, smart, and concise.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'A punchy 1-sentence weather feeling summary for today.',
            },
            clothingAdvice: {
              type: Type.STRING,
              description: 'Specific apparel, layering, footwear, and accessory recommendations (e.g., umbrella, sunglasses, windbreaker).',
            },
            outdoorActivityScore: {
              type: Type.INTEGER,
              description: 'Rating out of 10 for outdoor activity friendliness.',
            },
            outdoorActivityAdvice: {
              type: Type.STRING,
              description: 'Detailed activity suggestions (e.g., jogging, cycling, patio dining, or indoor stay) with best times of day.',
            },
            commuteAdvice: {
              type: Type.STRING,
              description: 'Commute, travel, or driving guidance based on visibility, wind, or rain.',
            },
            healthAdvice: {
              type: Type.STRING,
              description: 'Health & comfort tips (UV protection, hydration, allergies/air feel, thermal comfort).',
            },
            quickActionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 short bullet points of essential things to do before heading out today.',
            },
          },
          required: [
            'summary',
            'clothingAdvice',
            'outdoorActivityScore',
            'outdoorActivityAdvice',
            'commuteAdvice',
            'healthAdvice',
            'quickActionItems',
          ],
        },
      },
    });

    const jsonText = response.text || '{}';
    const parsedInsight = JSON.parse(jsonText);

    return res.json({ success: true, insight: parsedInsight });
  } catch (err: any) {
    console.error('Error in AI Insights endpoint:', err);
    return res.status(500).json({
      error: 'Failed to generate AI weather insights',
      details: err.message || 'Unknown server error',
    });
  }
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weather Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
