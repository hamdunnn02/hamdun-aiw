import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.json({ limit: "24kb" }));

// Basic per-IP protection for the small free testing allowance.
// This is not a substitute for persistent/global production rate limiting.
app.use("/api/", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Batas chat sementara tercapai. Coba lagi nanti." }
}));

app.use(express.static(path.join(__dirname, "public")));

const token = process.env.HF_TOKEN;
const model = process.env.HF_MODEL || "meta-llama/Llama-3.1-8B-Instruct";

const client = token
  ? new OpenAI({
      apiKey: token,
      baseURL: "https://router.huggingface.co/v1"
    })
  : null;

app.post("/api/chat", async (req, res) => {
  try {
    if (!client) {
      return res.status(503).json({
        error: "Hugging Face token belum dipasang. Tambahkan HF_TOKEN di Environment Variables."
      });
    }

    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 12) {
      return res.status(400).json({ error: "Format percakapan tidak valid." });
    }

    const safeMessages = messages.map((message) => {
      if (
        !message ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string"
      ) {
        throw new Error("Pesan tidak valid.");
      }

      return {
        role: message.role,
        content: message.content.slice(0, 3000)
      };
    });

    const completion = await client.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content:
            "Kamu adalah HAMDUN, asisten AI yang ramah, jelas, akurat, dan membantu. Jawab dalam bahasa yang digunakan pengguna. Jika tidak yakin, katakan dengan jujur. Jangan mengaku sebagai manusia."
        },
        ...safeMessages
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    const reply = completion.choices?.[0]?.message?.content;
    res.json({
      reply: typeof reply === "string" && reply.trim()
        ? reply
        : "Maaf, model belum memberikan jawaban. Coba lagi."
    });
  } catch (error) {
    console.error("HAMDUN AI provider error:", error?.message || error);

    const status = Number(error?.status);
    if (status === 429) {
      return res.status(429).json({
        error: "Kuota atau batas permintaan AI sedang tercapai. Coba lagi nanti."
      });
    }

    res.status(500).json({
      error: "AI sedang mengalami gangguan. Coba lagi beberapa saat."
    });
  }
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`HAMDUN AI berjalan di port ${port}`);
});
2
