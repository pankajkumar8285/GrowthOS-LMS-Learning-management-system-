import { model } from "../config/gemini.js";
import { buildSystemPrompt } from "../utils/promptbuilder.js";


const chatWithAI = async (req, res) => {
  try {
    const { messages, context } = req.body;

    if (!messages || !messages.length) {
      return res.status(400).json({ error: "messages required" });
    }

    const systemPrompt = buildSystemPrompt(context || {});

    const history = messages.slice(-20).map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: String(m.content).slice(0, 4000) }],
    }));

    const chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: systemPrompt }],
        },
        {
          role: "model",
          parts: [{ text: "Understood. Acting as LMS assistant." }],
        },
        ...history,
      ],
    });

    const lastMessage = messages[messages.length - 1].content;

    const result = await chat.sendMessage(lastMessage);
    const reply = result.response.text();

    return res.json({ reply });
  } catch (err) {
    console.error("Gemini Error:", err.message);
    return res.status(500).json({
      error: "AI service error",
    });
  }
};

export default chatWithAI;