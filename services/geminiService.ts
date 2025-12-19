import { GoogleGenAI } from "@google/genai";
import { SummaryLength, SummaryResult, ChatMessage, ImageSize } from "../types";

// Initialize the client strictly according to guidelines
// The API key is injected at build time via vite.config.ts into process.env.API_KEY
// We assume the variable is pre-configured, valid, and accessible.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getModelConfig = (length: SummaryLength) => {
  switch (length) {
    case 'short':
      return {
        model: "gemini-2.5-flash",
        config: {
          tools: [{ googleSearch: {} }],
        }
      };
    case 'deep_dive':
      return {
        model: "gemini-3-pro-preview",
        config: {
          tools: [{ googleSearch: {} }],
          // thinkingConfig: { thinkingBudget: 32768 } // 1.5-pro might not support thinking budget in standard API yet
        }
      };
    default:
      return {
        model: "gemini-2.5-flash",
        config: {
          tools: [{ googleSearch: {} }],
        }
      };
  }
};

const getWordCountInstructions = (length: SummaryLength): string => {
  switch (length) {
    case 'short':
      return "Strictly 30-50 words IN TAMIL. A single punchy paragraph. Direct facts only.";
    case 'medium':
      return "Approximately 150 words IN TAMIL. Focus on main points and key numbers.";
    case 'long':
      return "Approximately 300-400 words IN TAMIL. Balanced detail with background.";
    case 'deep_dive':
      return "Approximately 600+ words IN TAMIL. Comprehensive deep dive.";
    default:
      return "Approximately 150 words IN TAMIL";
  }
};

export const generateNewsSummary = async (
  url: string,
  length: SummaryLength
): Promise<SummaryResult> => {
  try {
    const lengthInstruction = getWordCountInstructions(length);
    const { model, config } = getModelConfig(length);

    // User's preferred style examples
    const styleExamples = `
      Reference Style 1: "14 மாதங்களுக்கு பிறகு இன்று பங்குச்சந்தை குறியீடான நிஃப்டி 50, 26,310.45 புள்ளிகளை அடைந்தும், சென்செக்ஸ் 86,055.86 அடைந்தும் புதிய உச்சத்தை எட்டியுள்ளது. நிஃப்டி 50 இந்த வருடத்தில் மட்டும் 10% ரிட்டர்ன்ஸை கொடுத்து முதலீட்டாளர்களை மகிழ்ச்சி அடைய வைத்துள்ளது. அமெரிக்க வட்டி குறைப்பு போன்ற பொருளாதார காரணங்களால் இந்த ஏற்றம் ஏற்பட்டுள்ளது."
      
      Reference Style 2: "இன்று சென்செக்ஸ் 1000 புள்ளிகள் உயர்ந்து 85,609 என்ற நிலையில் முடிந்தது. மேலும், நிஃப்டி 50, 320 புள்ளிகள் உயர்ந்து 26,205 என்ற நிலையில் முடிந்தது. அமெரிக்காவில் ரேட் கட் எதிர்பார்ப்பு, ரஷ்யா - உக்ரைன் போர் முடிவு போன்றவை பங்குச்சந்தை இன்று உயர காரணமாக அமைந்தது. இந்த உயர்வால் BSE சந்தையின் MARKET CAP ₹6 லட்சம் கோடி வரை உயர்ந்தது."
      
      Reference Style 3: "X (Twitter) யூசர்கள் மோசடியில் இருந்து தங்களை பாதுகாத்துக் கொள்ள புதிய அப்டேட்டை அறிமுகம் செய்துள்ளது. இதன் மூலம், எப்போது ஒரு கணக்கு திறக்கப்பட்டது, எத்தனை முறை பெயர் மாற்றம் செய்யப்பட்டது, ஒரு கணக்கின் இருப்பிடம் என்ன போன்ற விவரங்களை காட்ட தொடங்கியுள்ளது. இது மோசடியில் இருந்து பாதுகாக்க உதவுமென நிறுவனம் நம்புகிறது."
    `;

    // Constructing the prompt
    const prompt = `
      You are a professional News Editor for a Tamil Business News portal.
      
      **CRITICAL MANDATORY RULE: THE OUTPUT MUST BE IN TAMIL SCRIPT (தமிழ்).**
      **IF THE SOURCE ARTICLE IS IN ENGLISH, YOU MUST TRANSLATE THE KEY FACTS TO TAMIL.**
      **DO NOT OUTPUT THE SUMMARY IN ENGLISH.**

      Your task is to read the content at the following URL: ${url}
      
      You must also use the "googleSearch" tool to find and read other relevant articles on the same topic to verify facts and gain broader context.
      
      **STYLE GUIDE (Tanglish - STRICTLY FOLLOW THIS):**
      1. **Language**: Write in **Modern Tamil**.
         - You MAY use English words for: Technical terms, Business metrics, Company names (e.g., "Nifty 50", "Sensex", "Returns", "Rate Cut", "Market Cap", "Update", "Users", "CEO", "Revenue", "Profit").
         - You MUST use Tamil for: All verbs, sentence connectors, and general descriptions.
         - Example: "Google நிறுவனம் புதிய AI feature-ஐ launch செய்துள்ளது." (Correct)
         - Example: "Google launched a new AI feature." (WRONG - Do not do this)

      2. **Structure**: 
         - Start directly with the news. No "Here is the summary" intros.
         - Mimic the Reference Styles provided below.
      
      Target Length: ${lengthInstruction}.
      
      ${styleExamples}
      
      Instructions:
      1. Analyze the content deeply, focusing on Business, Finance, and Technology.
      2. Synthesize information from the provided URL and search results.
      3. **Generate the summary in Modern Tamil adhering strictly to the Style Guide.**
      4. START the response with a Header 1 (#) containing a catchy Title in TAMIL (or Tanglish) for the article.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: config,
    });

    const text = response.text || "சுருக்கத்தை உருவாக்க முடியவில்லை. (Summary could not be generated).";

    // Extract title if present (Simple heuristic: first line starting with #)
    const titleMatch = text.match(/^#\s*(.+)$/m);
    const title = titleMatch ? titleMatch[1] : undefined;

    // Extract grounding sources if available
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .filter((chunk: any) => chunk.web?.uri && chunk.web?.title)
      .map((chunk: any) => ({
        uri: chunk.web.uri,
        title: chunk.web.title,
      }));

    const uniqueSources = Array.from(new Map(sources.map((item: any) => [item.uri, item])).values()) as { uri: string; title: string }[];

    return {
      markdown: text,
      sources: uniqueSources,
      title: title,
    };

  } catch (error: any) {
    console.error("Error generating summary:", error);
    throw new Error(`சுருக்கத்தை உருவாக்க முடியவில்லை. (Failed to generate summary): ${error.message || error}`);
  }
};

export const generateArticleImage = async (promptText: string, size: ImageSize): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          { text: `Generate a high-quality, editorial-style news illustration for an article about: ${promptText}. The style should be modern, professional, and suitable for a business/tech publication. Minimal text.` }
        ]
      },
      config: {
        imageConfig: {
          imageSize: size,
          aspectRatio: "16:9"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Error generating image:", error);
    throw new Error("Image generation failed.");
  }
};

export const verifyFacts = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        You are a strict and meticulous Fact Checker & News Information Analyst for a Tamil news portal.
        Your task is to verify the claims in the following Tamil/Tanglish news summary using Google Search.
        
        Summary to verify:
        "${text}"
        
        Instructions:
        1. Use the googleSearch tool to verify key facts, numbers, dates, names, and context.
        2. **If the summary is accurate:** Confirm it explicitly with a green checkmark style statement.
        3. **If you find ANY incorrect, outdated, or misleading information:**
           - ❌ State clearly what is wrong.
           - ✅ **MANDATORY**: You MUST REWRITE the incorrect sentence/information with the CORRECT facts found in search.
           - Example Format for correction: "Incorrect: [Wrong Stat]. Corrected: [Right Stat] because [Reason/Source]."
        4. **Response Language:** Modern Tamil (Tanglish).
        5. **Format:** Use bullet points. Keep it clear and authoritative.
      `,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    return response.text || "சரிபார்ப்பில் பிழை ஏற்பட்டது. (Verification failed).";
  } catch (error) {
    console.error("Fact check error:", error);
    return "தகவல்களை சரிபார்க்க முடியவில்லை. (Could not verify facts at this time).";
  }
};

export const sendChatMessage = async (
  history: ChatMessage[],
  newMessage: string,
  context: string
): Promise<string> => {
  try {
    const contents = [
      {
        role: 'user',
        parts: [{
          text: `
          System Instruction: You are a helpful AI assistant discussing a news article. 
          Here is the context of the article the user is asking about:
          ${context}
          
          Answer the user's questions based on this context. 
          You can also use your general knowledge to explain terms or concepts mentioned.
          Reply in a helpful, conversational tone. 
          **IMPORTANT**: Always reply in Modern Tamil (Tanglish) unless the user specifically asks for English.
          `
        }]
      },
      { role: 'model', parts: [{ text: "சரி, நான் இந்த செய்தியைப் பற்றி பேச தயாராக இருக்கிறேன். (Ok, I'm ready to discuss this news)." }] },
      ...history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      })),
      { role: 'user', parts: [{ text: newMessage }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: contents
    });

    return response.text || "பதிலை உருவாக்க முடியவில்லை. (I couldn't generate a response).";

  } catch (error) {
    console.error("Chat error:", error);
    return "மன்னிக்கவும், பிழை ஏற்பட்டது. (Sorry, I encountered an error).";
  }
};