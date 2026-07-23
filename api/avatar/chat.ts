import dotenv from "dotenv";
import { parseJsonBody } from "../shared.js";

dotenv.config();

function createResponse(studentQuestion: string, courseTitle: string, lessonTitle: string, language: string) {
  const prompt = studentQuestion || "Let's help this student understand the lesson.";
  const spokenText = `Great question! Here's a clear explanation for ${lessonTitle} in ${courseTitle}.`;
  const languageMap: any = {
    English: {
      whiteboardNotes: `### Key Ideas\n- Understand what ${lessonTitle} means in ${courseTitle}.\n- Focus on the core concept clearly.\n- Apply the steps with an example.`,
      nextStepHint: `Try applying this concept by writing a short example or practice problem.`
    },
    Hindi: {
      whiteboardNotes: `### मुख्य विचार\n- ${lessonTitle} का मतलब ${courseTitle} में समझें।\n- मुख्य अवधारणा पर ध्यान दें।\n- एक उदाहरण के साथ अभ्यास करें।`, 
      nextStepHint: `इस अवधारणा को प्रयोग करके एक छोटा उदाहरण लिखने का प्रयास करें।`
    },
    Spanish: {
      whiteboardNotes: `### Ideas clave\n- Comprende qué significa ${lessonTitle} en ${courseTitle}.\n- Concéntrate en el concepto principal.\n- Aplica los pasos con un ejemplo.`, 
      nextStepHint: `Intenta aplicar este concepto escribiendo un pequeño ejemplo.`
    }
  };

  const translation = languageMap[language] || languageMap.English;

  return {
    spokenText: translation.spokenText || spokenText,
    expression: "explaining",
    gesture: "pointing",
    whiteboardNotes: translation.whiteboardNotes,
    exampleCode: `// Example for ${lessonTitle}\nconsole.log('Practice the main idea!');`,
    nextStepHint: translation.nextStepHint || "Try practicing this concept with a small code example."
  };
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    return res.end("Method Not Allowed");
  }

  try {
    const { studentQuestion, courseTitle, lessonTitle, currentWhiteboard, teacherName, language } = await parseJsonBody(req);
    const result = createResponse(studentQuestion || "Help me with this topic", courseTitle || "your course", lessonTitle || "this lesson", language || "English");
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify(result));
  } catch (err: any) {
    console.error("Avatar Chat Error:", err);
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: "Failed to generate teacher response." }));
  }
}
