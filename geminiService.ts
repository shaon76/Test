
import { GoogleGenAI, Type } from "@google/genai";
import { Employee, LeaveRequest } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateEmployeeInsight(employee: Employee, history: LeaveRequest[]) {
  const prompt = `Analyze this employee's leave pattern and professional profile:
  Name: ${employee.name}
  Designation: ${employee.designation}
  Joining Date: ${employee.joiningDate}
  Leave History: ${JSON.stringify(history)}
  
  Provide a brief professional/psychological summary and risk level regarding their retention or burnout.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            patterns: { type: Type.ARRAY, items: { type: Type.STRING } },
            riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] }
          },
          required: ["summary", "patterns", "riskLevel"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Insight Error:", error);
    return {
      summary: "Unable to generate AI insight at this time.",
      patterns: ["Data analysis unavailable"],
      riskLevel: "Low"
    };
  }
}
