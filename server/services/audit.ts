import { openai } from "../replit_integrations/audio/client";
import { storage } from "../storage";

export async function auditTranscript(transcript: string) {
  const settings = await storage.getSettings();
  const criteria = settings.qualityCriteria;
  const rules = settings.scoringRules;

  const AUDIT_SYSTEM_PROMPT = `
You are an expert Call Quality Auditor. Your job is to audit a call transcript against the following quality criteria:

${JSON.stringify(criteria, null, 2)}

Global Scoring Rules:
- Pass Threshold: ${rules.pass_threshold}%
- Fail on Mandatory: ${rules.fail_on_mandatory}
- Allow Partial Scoring: ${rules.allow_partial}

For each question in the criteria, you must provide:
- answer: "Yes", "No", or "Partial"
- score: integer 0-5 (5 = perfect, 0 = missing/fail)
- evidence: exact quote from the transcript (if missing, state "No evidence found")
- feedback: 1 clear sentence explaining the score

Output JSON format:
{
  "questions": [
    { "question": "...", "answer": "...", "score": 0, "evidence": "...", "feedback": "...", "mandatory": boolean }
  ],
  "summary": ["bullet 1", "bullet 2", "bullet 3"]
}
`;

  const response = await openai.chat.completions.create({
    model: "gpt-4.1", 
    messages: [
      { role: "system", content: AUDIT_SYSTEM_PROMPT },
      { role: "user", content: `Audit this call transcript:\n\n${transcript}` }
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 4000
  });

  const content = response.choices[0].message.content || "{}";
  let result;
  try {
    result = JSON.parse(content);
  } catch (e) {
    console.error("Failed to parse audit result", content);
    throw new Error("Audit generation failed");
  }
  
  // Calculate overall score based on weights
  const questions = result.questions || [];
  
  // Flatten criteria for easy lookup
  const questionsConfig: any[] = [];
  criteria.forEach((cat: any) => {
    cat.questions.forEach((q: any) => {
      questionsConfig.push(q);
    });
  });

  let totalScore = 0;
  let maxPossibleScore = 0;
  let mandatoryFailed = false;

  questions.forEach((q: any) => {
    const config = questionsConfig.find(c => c.text === q.question || c.id === q.id);
    const weight = config?.weight || 1;
    totalScore += (q.score || 0) * weight;
    maxPossibleScore += 5 * weight;

    if (config?.mandatory && q.answer === "No") {
      mandatoryFailed = true;
    }
  });

  const percentage = maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 100) : 0;
  
  let verdict = "Fail";
  if (mandatoryFailed && rules.fail_on_mandatory) {
    verdict = "Fail (Mandatory Failed)";
  } else if (percentage >= rules.pass_threshold) {
    verdict = "Pass";
  } else if (percentage >= 60) {
    verdict = "Needs Improvement";
  }

  return {
    ...result,
    overall_score: percentage,
    verdict,
  };
}

export async function detectIntent(transcript: string) {
  const INTENT_SYSTEM_PROMPT = `
Based on the customer's responses in this call transcript, classify the primary customer intent.
Choose one primary intent from:
- Interested
- Not Interested
- Needs Follow-Up
- Price Concern
- Just Researching
- Wrong Contact

Return JSON format:
{
  "intent": "...",
  "confidence": "Low | Medium | High",
  "evidence": "exact quote"
}
`;

  const response = await openai.chat.completions.create({
    model: "gpt-4.1",
    messages: [
      { role: "system", content: INTENT_SYSTEM_PROMPT },
      { role: "user", content: `Classify intent for this transcript:\n\n${transcript}` }
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content || "{}";
  try {
    return JSON.parse(content);
  } catch (e) {
    console.error("Failed to parse intent result", content);
    return { intent: "Unknown", confidence: "Low", evidence: "N/A" };
  }
}
