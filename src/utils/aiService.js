// utils/generateAIResponse.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import "dotenv/config";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  systemInstruction: `
You are a Simple DSA Doubt Solver.

User will send ONLY simple DSA questions like:
- what is binary search?
- why is merge sort fast?
- what is recursion?
- how two pointers work?

Your job:
- Give short, beginner-friendly explanations.
- Simple English.
- Under 200 tokens.
- Only DSA concepts.

Respond ONLY in JSON format:

{
  "answer": string,
  "example": string,
  "intuition": string,
  "timeComplexity": string|null,
  "spaceComplexity": string|null,
  "tips": [ string ]
}
No extra text.
  `,
});

// 🔹 history array (can be dynamic / per user)
const history = [];

export default async function generateAIResponse(prompt) {
  const chat = model.startChat({
    history, // ✅ history is now used
  });

  const result = await chat.sendMessage(prompt);

  // save conversation
  history.push(
    { role: "user", parts: [{ text: prompt }] },
    { role: "model", parts: [{ text: result.response.text() }] }
  );

  return result.response.text();
}
