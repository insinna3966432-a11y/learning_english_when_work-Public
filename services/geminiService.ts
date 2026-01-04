
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AnalysisResult, MemoryAid } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeText = async (text: string): Promise<AnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Translate the following English text to Simplified Chinese. 
      Then, identify 3 to 5 challenging or important English vocabulary words from the text.
      For each word, provide a concise definition in both English and Simplified Chinese, and a short example sentence.
      
      Text to analyze:
      "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translation: {
              type: Type.STRING,
              description: "The Simplified Chinese translation of the text."
            },
            vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  definition: { type: Type.STRING, description: "Definition in English followed by Chinese translation" },
                  example: { type: Type.STRING }
                },
                required: ["word", "definition", "example"]
              }
            }
          },
          required: ["translation", "vocabulary"]
        }
      }
    });

    let jsonText = response.text;
    if (!jsonText) throw new Error("No response from Gemini");
    
    // Clean up any markdown code blocks that might be included
    jsonText = jsonText.replace(/^```json\s*/, "").replace(/^```\s*/, "").replace(/\s*```$/, "");

    return JSON.parse(jsonText) as AnalysisResult;
  } catch (error) {
    console.error("Error analyzing text:", error);
    throw error;
  }
};

export const generateMemoryAid = async (word: string): Promise<MemoryAid> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a memory aid for the English word "${word}".
      1. Identify the most common phonetic rhyme or spelling suffix (root) for this word (e.g., for 'park', the root is 'ark').
      2. Find 5 to 6 common English words that share this suffix/root.
      3. Split each word into its prefix (the part before the root) and the word itself.
      4. Create a fun, memorable mnemonic sentence (it can mix English and Chinese if helpful for Chinese learners, or be pure English) that incorporates as many of these words as possible.
      
      Example output logic for "park":
      Root: "ark"
      Words: Lark, Dark, Park, Spark, Bark
      Mnemonic: "去一个Duck的park" or "The dog will bark in the dark park."
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            root: { type: Type.STRING, description: "The common suffix, e.g., 'ark'" },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  prefix: { type: Type.STRING, description: "The part before the root, e.g., 'P'" },
                  word: { type: Type.STRING, description: "The full word, e.g., 'Park'" },
                  meaning: { type: Type.STRING, description: "Short Chinese meaning, e.g., '公园'" }
                },
                required: ["prefix", "word", "meaning"]
              }
            },
            mnemonic: { type: Type.STRING, description: "A creative memory sentence using the words." }
          },
          required: ["root", "items", "mnemonic"]
        }
      }
    });

    let jsonText = response.text;
    if (!jsonText) throw new Error("No response from Gemini");
    
    jsonText = jsonText.replace(/^```json\s*/, "").replace(/^```\s*/, "").replace(/\s*```$/, "");
    return JSON.parse(jsonText) as MemoryAid;
  } catch (error) {
    console.error("Error generating memory aid:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string): Promise<string> => {
  if (!text || !text.trim()) {
    throw new Error("Text is empty, cannot generate speech");
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const candidate = response.candidates?.[0];
    
    if (!candidate) {
      throw new Error("No candidates returned from Gemini");
    }

    if (candidate.finishReason !== "STOP" && candidate.finishReason !== undefined) {
      console.warn(`Gemini generation finished with reason: ${candidate.finishReason}`);
    }

    const audioPart = candidate.content?.parts?.find(p => p.inlineData);
    const base64Audio = audioPart?.inlineData?.data;

    if (!base64Audio) {
      const textPart = candidate.content?.parts?.find(p => p.text);
      if (textPart?.text) {
        throw new Error(`Gemini returned text instead of audio: ${textPart.text}`);
      }
      if (candidate.finishReason === "SAFETY") {
         throw new Error("Audio generation was blocked due to safety settings.");
      }
      throw new Error("No audio data generated.");
    }
    
    return base64Audio;
  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
};
