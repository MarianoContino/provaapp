
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIPlanRequest, GeneratedPlan } from "../types";

// Initialize the Gemini client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const planSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    planName: { type: Type.STRING },
    description: { type: Type.STRING },
    schedule: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayName: { type: Type.STRING },
          focus: { type: Type.STRING },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                sets: { type: Type.INTEGER },
                reps: { type: Type.STRING },
                rest: { type: Type.INTEGER, description: "Rest in seconds" },
                notes: { type: Type.STRING },
              },
              required: ["name", "sets", "reps", "rest"],
            },
          },
        },
        required: ["dayName", "focus", "exercises"],
      },
    },
  },
  required: ["planName", "description", "schedule"],
};

export const generateWorkoutPlan = async (request: AIPlanRequest): Promise<GeneratedPlan | null> => {
  try {
    const languageMap = {
      en: 'English',
      it: 'Italian',
      de: 'German',
      fr: 'French',
      es: 'Spanish',
      pt: 'Portuguese',
      cn: 'Chinese (Simplified)'
    };
    
    const targetLang = languageMap[request.language || 'en'];

    const prompt = `
      Create a custom workout plan for a user with the following profile:
      - Age: ${request.userProfile.age}
      - Weight: ${request.userProfile.weightKg}kg
      - Height: ${request.userProfile.heightCm}cm
      - Experience Level: ${request.userProfile.experience}
      - Primary Goal: ${request.userProfile.goal}
      - Available Days: ${request.daysPerWeek} days per week
      - Equipment: ${request.equipment}

      The plan should be detailed, scientific, and progressive.
      IMPORTANT: All text content (plan name, description, day names, exercise names, notes) MUST be in ${targetLang}.
      Return the response in strict JSON format according to the schema.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: planSchema,
        systemInstruction: `You are an elite strength and conditioning coach. Create effective, balanced workout plans. Speak in ${targetLang}.`,
      },
    });

    const text = response.text;
    if (!text) return null;
    
    return JSON.parse(text) as GeneratedPlan;

  } catch (error) {
    console.error("Error generating workout plan:", error);
    throw error;
  }
};
