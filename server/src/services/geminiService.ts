import { IGeneratedContent } from '../models/GeneratedPaper';
import { IQuestionConfig } from '../models/Assignment';

function buildPrompt(
  extractedText: string,
  questionConfigs: IQuestionConfig[],
  additionalInstructions: string
): string {
  const totalMarks = questionConfigs.reduce(
    (sum, c) => sum + c.count * c.marks,
    0
  );

  const configList = questionConfigs
    .map(
      (c) =>
        `- ${c.count} ${c.type} question${c.count > 1 ? 's' : ''} worth ${c.marks} mark${c.marks > 1 ? 's' : ''} each`
    )
    .join('\n');

  const sectionMap: Record<string, string> = {
    'Multiple Choice Questions': 'Section A',
    'Short Questions': 'Section B',
    'Long Questions': 'Section C',
    'Numerical Problems': 'Section D',
    'Diagram/Graph-Based Questions': 'Section E',
  };

  return `You are an expert teacher. Your task is to create a structured question paper based ONLY on the provided study material.

STUDY MATERIAL:
---
${extractedText}
---

REQUIRED QUESTION CONFIGURATION:
${configList}

Total Marks: ${totalMarks}

ADDITIONAL INSTRUCTIONS:
${additionalInstructions || 'None provided.'}

RULES:
1. Generate questions STRICTLY from the study material above. Do NOT include topics outside it.
2. Group questions by type into separate sections (e.g., "Section A - Multiple Choice Questions").
3. MCQ questions MUST have exactly 4 options in format: "A. ...", "B. ...", "C. ...", "D. ..."
4. Assign realistic difficulty levels: "easy", "medium", or "hard".
5. Generate professional, educational instructions.
6. The "duration" should be calculated based on total marks (1 hour per 20 marks, minimum 1 hour).
7. Return ONLY valid JSON. NO markdown. NO code blocks. NO explanations.

REQUIRED JSON FORMAT:
{
  "title": "Question Paper",
  "duration": "3 Hours",
  "totalMarks": ${totalMarks},
  "instructions": [
    "Attempt all questions.",
    "Write answers in clear, legible handwriting.",
    "Marks are indicated in brackets against each question.",
    "Draw diagrams wherever necessary."
  ],
  "sections": [
    {
      "title": "${questionConfigs[0] ? (sectionMap[questionConfigs[0].type] || 'Section A') : 'Section A'} — ${questionConfigs[0]?.type || 'Questions'}",
      "instruction": "Attempt all questions. Each question carries ${questionConfigs[0]?.marks || 1} mark${(questionConfigs[0]?.marks || 1) > 1 ? 's' : ''}.",
      "questions": [
        {
          "questionNumber": 1,
          "type": "MCQ",
          "question": "Sample question text here",
          "options": ["A. Option one", "B. Option two", "C. Option three", "D. Option four"],
          "difficulty": "easy",
          "marks": 1
        }
      ]
    }
  ]
}

Now generate the actual question paper based on the study material provided.`;
}

function extractJSON(text: string): string {
  const jsonBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonBlockMatch) return jsonBlockMatch[1].trim();

  const objectMatch = text.match(/\{[\s\S]*\}/);
  if (objectMatch) return objectMatch[0];

  return text.trim();
}

function validateAndNormalize(content: unknown): IGeneratedContent {
  if (typeof content !== 'object' || content === null) {
    throw new Error('AI returned invalid content structure');
  }

  const obj = content as Record<string, unknown>;

  if (!obj.title || typeof obj.title !== 'string') obj.title = 'Question Paper';
  if (!obj.duration || typeof obj.duration !== 'string') obj.duration = '3 Hours';
  if (!obj.totalMarks || typeof obj.totalMarks !== 'number') obj.totalMarks = 0;
  if (!Array.isArray(obj.instructions)) obj.instructions = ['Attempt all questions.'];
  if (!Array.isArray(obj.sections) || obj.sections.length === 0) {
    throw new Error('AI returned no question sections. Please try again.');
  }

  return obj as unknown as IGeneratedContent;
}

export async function generateAssessment(
  extractedText: string,
  questionConfigs: IQuestionConfig[],
  additionalInstructions: string
): Promise<IGeneratedContent> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured');
  }

  const prompt = buildPrompt(extractedText, questionConfigs, additionalInstructions);

  const timeoutMs = 120000;
  const response = await Promise.race([
    fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 8192,
        response_format: { type: 'json_object' },
      }),
    }),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Groq API timed out after 2 minutes. Please try again.')), timeoutMs)
    ),
  ]);

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq API error ${response.status}: ${err}`);
  }

  const data = await response.json() as { choices: { message: { content: string } }[] };
  const responseText = data.choices[0]?.message?.content || '';

  const cleanedJSON = extractJSON(responseText);

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleanedJSON);
  } catch {
    throw new Error('AI returned malformed JSON. Please try generating again.');
  }

  return validateAndNormalize(parsed);
}
