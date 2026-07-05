import { geminiModel } from "@/lib/gemini";
import { PredictionResult } from "@/types";

const buildPrompt = (story: string): string => `
You are an expert story analyst AI. Analyze the following story excerpt deeply and respond ONLY with a valid JSON object — no markdown, no backticks, no explanation.

Story:
"""
${story}
"""

Respond with this exact JSON structure:
{
  "mainPrediction": "A 2-3 sentence most likely prediction of what happens next",
  "confidence": 78,
  "genre": "detected genre (e.g. Anime, Fantasy, Thriller, Sci-Fi)",
  "characters": [
    { "name": "Character Name", "survivalChance": 85 }
  ],
  "modes": [
    {
      "type": "most_likely",
      "label": "Most Likely",
      "prediction": "2-3 sentence prediction of the most probable outcome",
      "confidence": 82,
      "reasoning": "1-2 sentence explanation of why this is most likely",
      "characters": [
        { "name": "Character Name", "survivalChance": 85 }
      ]
    },
    {
      "type": "dark_ending",
      "label": "Dark Ending",
      "prediction": "2-3 sentence prediction of the darkest possible outcome",
      "confidence": 35,
      "reasoning": "1-2 sentence explanation of what leads to this dark outcome",
      "characters": [
        { "name": "Character Name", "survivalChance": 20 }
      ]
    },
    {
      "type": "best_ending",
      "label": "Best Ending",
      "prediction": "2-3 sentence prediction of the best possible outcome",
      "confidence": 28,
      "reasoning": "1-2 sentence explanation of what makes this the best outcome",
      "characters": [
        { "name": "Character Name", "survivalChance": 95 }
      ]
    },
    {
      "type": "unexpected_twist",
      "label": "Unexpected Twist",
      "prediction": "2-3 sentence prediction of a shocking plot twist",
      "confidence": 20,
      "reasoning": "1-2 sentence explanation of the clues that hint at this twist",
      "characters": [
        { "name": "Character Name", "survivalChance": 50 }
      ]
    },
    {
      "type": "most_emotional",
      "label": "Most Emotional",
      "prediction": "2-3 sentence prediction of the most emotionally impactful outcome",
      "confidence": 45,
      "reasoning": "1-2 sentence explanation of why this would be emotionally devastating",
      "characters": [
        { "name": "Character Name", "survivalChance": 40 }
      ]
    }
  ],
  "evidence": [
    {
      "clue": "A specific detail or clue from the story",
      "significance": "Why this detail matters for future events"
    }
  ],
  "alternativeTimeline": "A 2-3 sentence alternative outcome where things go completely differently",
  "whatIf": "A 2-3 sentence exploration of what would happen if the main character made the opposite choice"
}

Rules:
- confidence values are numbers between 10 and 95
- For dark_ending: ALL characters must have survivalChance between 5 and 35 — make them very low
- For best_ending: ALL characters must have survivalChance between 75 and 99 — make them very high  
- For most_likely: survivalChance should be realistic between 40 and 85
- For unexpected_twist: survivalChance should be unpredictable, mix of very high and very low
- For most_emotional: key characters should have low survivalChance between 15 and 50
- survivalChance values MUST be dramatically different between dark_ending and best_ending
- Extract up to 4 characters maximum
- Only include characters explicitly named in the story
- Extract 3-4 pieces of evidence from the story
- Return pure JSON only, no markdown
`;

export const generatePrediction = async (
  story: string
): Promise<PredictionResult> => {
  if (!story || story.trim().length < 20) {
    throw new Error("Story is too short. Give us more to work with.");
  }

  if (story.trim().length > 3000) {
    throw new Error("Story is too long. Keep it under 3000 characters.");
  }

  const prompt = buildPrompt(story.trim());
  const result = await geminiModel.generateContent(prompt);
  const raw = result.response.text().trim();

  let parsed: PredictionResult;

  try {
    parsed = JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("AI returned an unexpected format. Try again.");
    parsed = JSON.parse(match[0]);
  }

  return parsed;
};