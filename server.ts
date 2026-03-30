import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

  // API routes
  app.post("/api/generate-text", async (req, res) => {
    try {
      const { prompt, model = "openai/gpt-3.5-turbo" } = req.body;

      if (!OPENROUTER_API_KEY) {
        return res.status(500).json({ error: "OPENROUTER_API_KEY not configured" });
      }

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "HTTP-Referer": "https://ai.studio/build", // Optional, for OpenRouter rankings
          "X-Title": "OpenRouter AI Hub", // Optional
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: "user", content: prompt }
          ]
        })
      });

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Text generation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/generate-image", async (req, res) => {
    try {
      const { prompt, model = "stabilityai/stable-diffusion-xl" } = req.body;

      if (!OPENROUTER_API_KEY) {
        return res.status(500).json({ error: "OPENROUTER_API_KEY not configured" });
      }

      // Note: OpenRouter handles image generation via chat completions for some models
      // or specific endpoints if they follow OpenAI's images API.
      // Most OpenRouter image models are used via chat completions that return a URL or base64.
      // However, let's assume standard chat completion for now as it's the most common way on OpenRouter.
      
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: "user", content: `Generate an image based on this prompt: ${prompt}` }
          ]
        })
      });

      const data = await response.json();
      // OpenRouter image models usually return the image URL in the message content or as an attachment.
      res.json(data);
    } catch (error: any) {
      console.error("Image generation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
