import generateAIResponse from "../utils/aiService.js";
import analyzeCode from "../utils/dsaAnalyzerService.js"
function buildPrompt(question) {
  return `
User doubt: "${question}"

Respond ONLY in valid JSON:
{
  "answer": string,
  "example": string,
  "intuition": string,
  "timeComplexity": string|null,
  "spaceComplexity": string|null,
  "tips": [ string ]
}
No extra text.
  `;
}

export const askDoubt = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question)
      return res.status(400).json({ error: "question required" });

    const prompt = buildPrompt(question);

    const raw = await generateAIResponse(prompt);

    let json;
    try {
      json = JSON.parse(raw);
    } catch (err) {
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      json = JSON.parse(raw.slice(start, end + 1));
    }

    return res.json({ ok: true, result: json });

  } catch (err) {
    console.error("AI error:", err.message);
    return res.status(500).json({ error: "AI error", detail: err.message });
  }
};




export const analyzeCodeController = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Code is required"
      });
    }

    const analysis = await analyzeCode(code);

    res.status(200).json({
      success: true,
      analysis
    });

  } catch (error) {
    console.error("Code analysis error:", error);
    res.status(500).json({
      success: false,
      message: "AI analysis failed",
      error: error.message
    });
  }
};






