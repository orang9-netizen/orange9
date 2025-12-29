
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const FOOD_HEALTH_DIAGNOSTIC_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    healthGrade: { type: Type.STRING },
    calories: { type: Type.NUMBER },
    metabolicImpact: { type: Type.STRING },
    pros: { type: Type.ARRAY, items: { type: Type.STRING } },
    cons: { type: Type.ARRAY, items: { type: Type.STRING } },
    nutrients: {
      type: Type.OBJECT,
      properties: {
        protein: { type: Type.NUMBER },
        carbs: { type: Type.NUMBER },
        fat: { type: Type.NUMBER },
        fiber: { type: Type.NUMBER }
      },
      required: ["protein", "carbs", "fat", "fiber"]
    },
    recommendation: { type: Type.STRING }
  },
  required: ["name", "healthGrade", "calories", "metabolicImpact", "pros", "cons", "nutrients", "recommendation"]
};

export const generateMeditationScript = async (mood: string, duration: number, activityLevel: string) => {
  const prompt = `Generate a guided meditation script for someone who is feeling ${mood} after a ${activityLevel} day. The session is ${duration} minutes. Focus on neurological calming and physiological release.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });
  return response.text;
};

export const getSleepOptimizationAdvice = async (hours: number, quality: number, stress: string) => {
  const prompt = `Analyze sleep: ${hours}h, ${quality}% quality, with ${stress} stress. Suggest 3 scientific protocols to optimize circadian rhythm and REM sleep.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });
  return response.text;
};

export const getFocusProtocol = async (task: string, duration: number) => {
  const prompt = `Create a focus protocol for: "${task}" for ${duration} minutes. Include environmental advice, neuro-priming, and a structure (e.g., Pomodoro variants).`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });
  return response.text;
};

export const getMobilityRoutine = async (lastWorkout: string) => {
  const prompt = `Suggest a 5-minute 'Mobility Snack' active recovery routine for someone whose last workout was: ${lastWorkout}. Focus on joint lubrication and muscle lengthening.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });
  return response.text;
};

export const analyzeFoodHealth = async (base64Image: string) => {
  const prompt = `Act as a Clinical Nutritionist and Metabolic Specialist. Analyze this meal photo. Provide a detailed health diagnostic including a health grade (A+ to F), biological pros/cons, metabolic impact, and macro estimations.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      { parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Image } }, { text: prompt }] }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: FOOD_HEALTH_DIAGNOSTIC_SCHEMA
    }
  });
  return JSON.parse(response.text);
};

export const getMetabolicPlan = async (remainingCals: number, remainingMacros: any, goal: string) => {
  const prompt = `Suggest a 3-meal navigation plan for ${remainingCals} cals (P:${remainingMacros.p}g, C:${remainingMacros.c}g, F:${remainingMacros.f}g) and a goal to ${goal}.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            time: { type: Type.STRING },
            name: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            macros: { type: Type.OBJECT, properties: { p: { type: Type.NUMBER }, c: { type: Type.NUMBER }, f: { type: Type.NUMBER } }, required: ["p", "c", "f"] },
            suggestion: { type: Type.STRING },
            why: { type: Type.STRING }
          },
          required: ["time", "name", "calories", "macros", "suggestion", "why"]
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const analyzeProgressPhoto = async (base64Image: string, weight: number) => {
  const prompt = `Analyze this progress photo for a ${weight}kg user. Focus on muscle definition and posture.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      { parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Image } }, { text: prompt }] }
    ]
  });
  return response.text;
};

export const analyzeFoodImage = async (base64Image: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      { parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Image } }, { text: "Analyze this meal nutrition." }] }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
          fiber: { type: Type.NUMBER },
          sugar: { type: Type.NUMBER },
          sodium: { type: Type.NUMBER },
          servingSize: { type: Type.STRING }
        },
        required: ["name", "calories", "protein", "carbs", "fat", "fiber", "sugar", "sodium", "servingSize"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const analyzeFoodText = async (text: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: text,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
          fiber: { type: Type.NUMBER },
          sugar: { type: Type.NUMBER },
          sodium: { type: Type.NUMBER },
          servingSize: { type: Type.STRING }
        },
        required: ["name", "calories", "protein", "carbs", "fat", "fiber", "sugar", "sodium", "servingSize"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const getAIPrediction = async (history: any[], profile: any, vitality?: any) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Predict physiological state from profile: ${JSON.stringify(profile)}, history: ${JSON.stringify(history)}. 2 sentences max.`,
    config: { tools: [{ googleSearch: {} }] }
  });
  return { text: response.text, sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] };
};

export const generateWorkoutSuggestions = async (profile: any, history: any[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Suggest 3 workouts based on: ${JSON.stringify(profile)} and history: ${JSON.stringify(history)}.`,
    config: { 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            duration: { type: Type.NUMBER },
            intensity: { type: Type.STRING },
            focus: { type: Type.STRING },
            description: { type: Type.STRING },
            why: { type: Type.STRING },
            neuralRecoveryScore: { type: Type.NUMBER },
            preWorkoutAdvice: { type: Type.STRING },
            postWorkoutAdvice: { type: Type.STRING }
          },
          required: ["title", "duration", "intensity", "focus", "description", "why", "neuralRecoveryScore", "preWorkoutAdvice", "postWorkoutAdvice"]
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const getWorkoutFuelAdvice = async (workout: string, duration: number, intensity: string, goal: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Nutrition for ${duration}m ${workout} to ${goal}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: { pre: { type: Type.STRING }, post: { type: Type.STRING } },
        required: ["pre", "post"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const getHydrationNeeds = async (weight: number, activityLevel: string, recentWorkouts: any[], location?: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Hydration for ${weight}kg, ${activityLevel}.`,
    config: { tools: [{ googleSearch: {} }] }
  });
  return { text: response.text, sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] };
};

export const estimateWorkoutCalories = async (activity: string, duration: number, intensity: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Calories for ${duration}m ${activity} at ${intensity}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: { caloriesBurned: { type: Type.NUMBER }, explanation: { type: Type.STRING } },
        required: ["caloriesBurned", "explanation"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateRecipe = async (ingredients: string, restrictions: string, targetCals: number) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Recipe with ${ingredients}. ${restrictions}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
          prepTime: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER }
        },
        required: ["name", "ingredients", "instructions", "prepTime", "calories", "protein", "carbs", "fat"]
      }
    }
  });
  return { recipe: JSON.parse(response.text), sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] };
};
