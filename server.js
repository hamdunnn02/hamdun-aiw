import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: "32kb" }));
app.use("/api/", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Batas permintaan sementara tercapai. Coba lagi nanti." }
}));
app.use(express.static(path.join(__dirname, "public")));

const apiKey = process.env.OPENAI_API_KEY;
const client = apiKey ? new OpenAI({ apiKey }) : null;
const model = process.env.OPENAI_MODEL || "gpt-6-luna";

app.post("/api/chat", async (req, res) => {
  try {
    if (!client) {
      return res.status(503).json({ error: "API key belum dipasang. Isi OPENAI_API_KEY di file .env." });
    }

    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
      return res.status(400).json({ error: "Format percakapan tidak valid." });
    }

    const safeMessages = messages.map((m) => {
      if (!["user", "assistant"].includes(m.role) || typeof m.content !== "string") {
        throw new Error("Pesan tidak valid.");
      }
      return { role: m.role, content: m.content.slice(0, 12000) };
    });

    const response = await client.responses.create({
      model,
      instructions: "Kamu adalah HAMDUN, asisten AI yang ramah, jelas, akurat, dan membantu. Jawab dalam bahasa yang digunakan pengguna. Jika tidak yakin, katakan dengan jujur.",
      input: safeMessages,
      max_output_tokens: 700
    });

    res.json({ reply: response.output_text || "Maaf, belum ada jawaban yang bisa ditampilkan." });
  } catch (error) {
    console.error("Chat API error:", error?.message || error);
    res.status(500).json({ error: "Terjadi kesalahan saat menghubungi AI. Periksa konfigurasi API dan coba lagi." });
  }
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`HAMDUN AI berjalan di http://localhost:${port}`));