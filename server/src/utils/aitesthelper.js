import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const generateQuestionsWithAI = async (text, numQuestions = 10) => {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              questionText: { type: "string" },
              options: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    text:      { type: "string"  },
                    isCorrect: { type: "boolean" },
                  },
                  required: ["text", "isCorrect"],
                },
              },
              marks:        { type: "number" },
              negativeMarks: { type: "number" },
              partialMarks:  { type: "number" },
              explanation:   { type: "string"  },
              type: { type: "string", enum: ["single", "multiple"] },
            },
            required: ["questionText", "options", "marks", "type"],
          },
        },
      },
    });

    const prompt = `Generate EXACTLY ${numQuestions} MCQ questions from the following content. 
Return EXACTLY ${numQuestions} questions — no more, no less.
Content: ${text.slice(0, 5000)}`;

    const result   = await model.generateContent(prompt);
    const response = await result.response;
    const rawData  = JSON.parse(response.text());

    // Validation & Formatting
    const validated = rawData
      .map((q) => {
        if (!q.questionText || !Array.isArray(q.options) || q.options.length < 2) return null;
        const hasCorrect = q.options.some((o) => o.isCorrect);
        if (!hasCorrect) return null;

        return {
          questionText:  q.questionText,
          options:       q.options.map((opt) => ({
            text:      opt.text || "",
            isCorrect: !!opt.isCorrect,
          })),
          marks:         q.marks         || 1,
          negativeMarks: q.negativeMarks || 0,
          partialMarks:  q.partialMarks  || 0,
          explanation:   q.explanation   || "",
          type:          q.type === "multiple" ? "multiple" : "single",
        };
      })
      .filter(Boolean);

    if (validated.length === 0) {
      throw new Error("Gemini returned invalid questions");
    }

    if (validated.length < numQuestions) {
      console.warn(
        `Gemini returned ${validated.length} questions but ${numQuestions} were requested.`
      );
    }

    return validated;

  } catch (err) {
    console.error("GEMINI ERROR:", err.message);
    throw new Error("Gemini failed to generate valid questions");
  }
};