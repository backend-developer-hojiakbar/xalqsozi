import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a high-quality news article using Thinking Mode (Gemini 3 Pro).
 * High accuracy and reasoning.
 */
export const generateDeepArticle = async (topic: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Write a comprehensive, deep-dive news article about: ${topic}. Structure it with a headline, introduction, detailed body, and conclusion. Use professional journalistic tone in Uzbek language.`,
      config: {
        thinkingConfig: { thinkingBudget: 16000 }, // Using high budget for reasoning
      },
    });
    return response.text || "Maqola yaratishda xatolik yuz berdi.";
  } catch (error) {
    console.error("Article Gen Error:", error);
    return "Tizim xatosi: Maqola yaratib bo'lmadi.";
  }
};

/**
 * Generates an image for the article with specific aspect ratio.
 */
export const generateNewsImage = async (prompt: string, aspectRatio: string = "16:9"): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any, 
          imageSize: "1K"
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Gen Error:", error);
    return null;
  }
};

/**
 * Fast summary or chat response using Flash Lite for low latency.
 */
export const quickChat = async (message: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite-latest", // Fast model
      contents: message,
      config: {
        systemInstruction: "You are a helpful news assistant for Xalq So'zi. Answer briefly and politely in Uzbek.",
      }
    });
    return response.text || "...";
  } catch (error) {
    return "Xatolik.";
  }
};

/**
 * Grounded Search for real-time news checking.
 */
export const searchNews = async (query: string): Promise<{text: string, sources: any[]}> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find the latest news about: ${query}. Summarize it in Uzbek.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "Ma'lumot topilmadi.";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    return { text, sources };
  } catch (error) {
    console.error("Search Error:", error);
    return { text: "Qidiruvda xatolik.", sources: [] };
  }
};

/**
 * Helper to decode base64 string to Uint8Array.
 */
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Establishes a Live API session for real-time audio interaction.
 */
export const connectLiveSession = async (
  onAudioData: (data: Uint8Array) => void,
  onClose: () => void
) => {
  const sessionPromise = ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: () => {
        console.log("Live session connected");
      },
      onmessage: (message) => {
        const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
          onAudioData(decode(base64Audio));
        }
        
        if (message.serverContent?.interrupted) {
             console.log("Interrupted");
        }
      },
      onclose: () => {
        console.log("Live session closed");
        onClose();
      },
      onerror: (error) => {
        console.error("Live session error:", error);
        onClose();
      }
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
      systemInstruction: "You are a polite news assistant for Xalq So'zi. Speak in Uzbek.",
    }
  });

  return {
    sendAudio: (base64Data: string) => {
      sessionPromise.then((session) => {
        session.sendRealtimeInput({
          media: {
            mimeType: 'audio/pcm;rate=16000',
            data: base64Data
          }
        });
      });
    },
    close: () => {
      sessionPromise.then((session) => session.close());
    }
  };
};