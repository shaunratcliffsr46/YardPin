import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateItemsList(title: string, description: string) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `Based on this yard/garage sale listing, generate a concise JSON array
of 6–10 likely items a shopper might find. Respond with ONLY valid JSON, no prose.

Title: ${title}
Description: ${description}

Example response: ["Kids clothes","Kitchen gadgets","Tools","Books","Toys","Furniture"]`;
  const res = await model.generateContent(prompt);
  const text = res.response.text().trim();
  try {
    const cleaned = text.replace(/^```json\s*|\s*```$/g, "");
    const arr = JSON.parse(cleaned);
    return Array.isArray(arr) ? arr.slice(0, 10).map(String) : [];
  } catch {
    return [];
  }
}
