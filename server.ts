import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini client if API key is present
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // API endpoint for AI proof & insights
  app.post("/api/gemini/proof", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      if (!ai) {
        return res.status(500).json({
          error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your secrets."
        });
      }

      const systemInstruction = `You are LimitVerse AI, a world-class probability theory professor and visualization expert.
Given a query or topic related to probability limit theory (e.g., Law of Large Numbers, Central Limit Theorem, almost sure convergence, Markov chains, random walks), you will provide a deep mathematical proof, dynamic visualization parameters, mapping to reality, and a theorem relations graph.
Your response MUST be a JSON object strictly matching the schema provided. No conversational wrapper outside the JSON.`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "Title of the proof or topic (e.g. Weak Law of Large Numbers)."
          },
          chatReply: {
            type: Type.STRING,
            description: "A friendly, direct, clear, and concise expert answer tailored to the user's inquiry (1-3 sentences in precise scholarly Chinese. No long-winded formulas here, be directly answers-oriented, summarizing the essence for immediate clarity)."
          },
          proofMarkdown: {
            type: Type.STRING,
            description: "Fully detailed, beautiful LaTeX-supported markdown explaining the formal theorem, conditions, and mathematical proof step-by-step."
          },
          behaviorExplanation: {
            type: Type.STRING,
            description: "An intuitive explanation of the limit behavior. Why does it stabilize? What does it converge to?"
          },
          realWorldMapping: {
            type: Type.STRING,
            description: "Interesting practical real-world examples, AI applications, or physical processes that reflect this theorem."
          },
          theoremsRelation: {
            type: Type.OBJECT,
            properties: {
              nodes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                    type: { type: Type.STRING, description: "Type/category of node, e.g., 'Theorem', 'Condition', 'ConvergenceType', 'Application'" },
                    description: { type: Type.STRING }
                  },
                  required: ["id", "label", "type", "description"]
                }
              },
              links: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    source: { type: Type.STRING },
                    target: { type: Type.STRING },
                    type: { type: Type.STRING, description: "Relationship type, e.g., 'implies', 'strengthens', 'applies_to', 'requires'" }
                  },
                  required: ["source", "target", "type"]
                }
              }
            },
            required: ["nodes", "links"]
          },
          suggestedSimulation: {
            type: Type.OBJECT,
            properties: {
              playgroundType: { 
                type: Type.STRING, 
                description: "Which playground is most relevant: 'random-process', 'lln', 'clt', 'convergence', or 'markov'."
              },
              simulationDescription: {
                type: Type.STRING,
                description: "Explanation of how to set up the simulation to observe this limit behavior."
              },
              recommendedParams: {
                type: Type.OBJECT,
                properties: {
                  sampleSize: { type: Type.INTEGER, description: "Recommended sample size or trials count." },
                  distribution: { type: Type.STRING, description: "Recommended starting distribution (e.g. Bernoulli, Normal, Uniform, Exponential)." },
                  parameterValue: { type: Type.NUMBER, description: "e.g., probability p for Bernoulli, lambda for poisson." }
                }
              }
            },
            required: ["playgroundType", "simulationDescription"]
          }
        },
        required: [
          "title", 
          "chatReply",
          "proofMarkdown", 
          "behaviorExplanation", 
          "realWorldMapping", 
          "theoremsRelation", 
          "suggestedSimulation"
        ]
      };

      let result;
      try {
        result = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: `Provide deep visual-mathematical analysis for: ${prompt}`,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema,
            temperature: 0.2
          }
        });
      } catch (err1: any) {
        console.warn("gemini-2.5-flash failed, trying gemini-2.0-flash fallback:", err1);
        try {
          result = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: `Provide deep visual-mathematical analysis for: ${prompt}`,
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema,
              temperature: 0.2
            }
          });
        } catch (err2: any) {
          console.warn("gemini-2.0-flash failed, trying gemini-3.1-pro-preview fallback:", err2);
          result = await ai.models.generateContent({
            model: "gemini-3.1-pro-preview",
            contents: `Provide deep visual-mathematical analysis for: ${prompt}`,
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema,
              temperature: 0.2
            }
          });
        }
      }

      const responseText = result.text;
      if (!responseText) {
        throw new Error("Empty response from Gemini API");
      }

      // Robust JSON extraction helper for backend proxy
      let cleaned = responseText.trim();
      if (cleaned.includes('```json')) {
        const match = cleaned.match(/```json\s*(\{[\s\S]*?\})\s*```/);
        if (match) cleaned = match[1];
      } else if (cleaned.includes('```')) {
        const match = cleaned.match(/```\s*(\{[\s\S]*?\})\s*```/);
        if (match) cleaned = match[1];
      }
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleaned = cleaned.substring(firstBrace, lastBrace + 1);
      }

      const parsedJSON = JSON.parse(cleaned);
      res.json(parsedJSON);

    } catch (error: any) {
      console.error("Gemini Proof API error:", error);
      res.status(500).json({ error: error?.message || "Internal Server Error" });
    }
  });

  // Vite development middleware vs Static Production bundle
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LimitVerse server running on http://localhost:${PORT}`);
  });
}

startServer();
