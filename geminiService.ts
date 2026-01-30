
import { GoogleGenAI, Type } from "@google/genai";
import { FinalReport, BrandCategory, CampaignGoal, AnalysisModuleResult, Verdict, GroundingSource } from "./types";
import { SYSTEM_PROMPT } from "./constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Step 1: Research the influencer using Google Search Grounding
 * Now specifically searching for identity, category-relevant posts, AND their direct URLs.
 */
async function fetchRealInfluencerData(handle: string, category: BrandCategory): Promise<{ data: string; sources: GroundingSource[] }> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Find real-time public data for the Instagram influencer @${handle}. 
               Look for: 
               1. Profile details: Display name, follower count, and a direct URL to their high-resolution profile picture.
               2. Core engagement metrics (ER%).
               3. RELEVANCE CHECK: Find 3-5 specific recent posts related to ${category}. 
                  For each post, find: the direct Instagram URL, thumbnail image URL, date, caption, and engagement (likes/comments).
               4. Audience sentiment: Are followers asking about products in the ${category} space?
               5. Promotion saturation: How many of their last 10 posts are ads?`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources: GroundingSource[] = groundingChunks
    .filter((chunk: any) => chunk.web)
    .map((chunk: any) => ({
      title: chunk.web.title || "Source",
      uri: chunk.web.uri,
    }));

  return {
    data: response.text || "No data found",
    sources,
  };
}

/**
 * Step 2: Analyze facts and generate the structured ROI report
 */
export async function runFullAnalysis(handle: string, category: BrandCategory, goal: CampaignGoal): Promise<FinalReport> {
  const research = await fetchRealInfluencerData(handle, category);

  const analysisResponse = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `You are given the following research data about Instagram influencer @${handle}:
               
               RESEARCH DATA:
               ${research.data}
               
               TASK:
               Analyze this influencer for a brand in the ${category} category with a goal of ${goal}.
               Produce a high-precision ROI risk report.
               
               RULES:
               1. Identify the 3-5 most RELEVANT posts to ${category} from the research. If none, leave array empty.
               2. MUST include a 'url' (direct Instagram link) for every relevant post identified.
               3. Extract a high-res profile photo URL, display name, and follower count.
               4. Calculate scores based on intent and fit for ${category}.
               5. The verdict must be GO, TEST WITH SMALL BUDGET, or NO-GO.`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          buying_intent_percentage: { type: Type.NUMBER },
          passive_engagement_percentage: { type: Type.NUMBER },
          spam_percentage: { type: Type.NUMBER },
          fit_score: { type: Type.NUMBER },
          fit_explanation: { type: Type.STRING },
          red_flags: { type: Type.ARRAY, items: { type: Type.STRING } },
          key_insights: { type: Type.ARRAY, items: { type: Type.STRING } },
          sample_comments: { type: Type.ARRAY, items: { type: Type.STRING } },
          authenticity_score: { type: Type.NUMBER },
          promotion_saturation: { type: Type.NUMBER },
          profile: {
            type: Type.OBJECT,
            properties: {
              photo_url: { type: Type.STRING },
              display_name: { type: Type.STRING },
              follower_count: { type: Type.STRING },
              platform: { type: Type.STRING }
            },
            required: ["photo_url", "display_name", "follower_count", "platform"]
          },
          relevant_posts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                thumbnail: { type: Type.STRING },
                url: { type: Type.STRING },
                date: { type: Type.STRING },
                caption: { type: Type.STRING },
                engagement: { type: Type.STRING }
              },
              required: ["thumbnail", "url", "date", "caption", "engagement"]
            }
          }
        },
        required: [
          "buying_intent_percentage", "passive_engagement_percentage", "spam_percentage",
          "fit_score", "fit_explanation", "red_flags", "key_insights", 
          "sample_comments", "authenticity_score", "promotion_saturation", "profile", "relevant_posts"
        ]
      }
    }
  });

  const result: AnalysisModuleResult = JSON.parse(analysisResponse.text || '{}');
  
  // Deterministic ROI Scoring Engine Logic
  const overall_score = Math.round(
    (result.buying_intent_percentage * 0.35) +
    (result.fit_score * 0.25) +
    ((100 - result.spam_percentage) * 0.20) +
    ((100 - result.promotion_saturation) * 0.10) +
    (result.authenticity_score * 0.10)
  );

  let verdict = Verdict.NO_GO;
  if (overall_score >= 70) verdict = Verdict.GO;
  else if (overall_score >= 50) verdict = Verdict.TEST;

  return {
    handle,
    category,
    goal,
    overall_score,
    verdict,
    modules: result,
    timestamp: new Date().toISOString(),
    sources: research.sources
  };
}
