import dotenv from "dotenv";
import { parseJsonBody } from "../shared.js";

dotenv.config();

function generateOfflineStudyNotes(subject: string, course: string, lesson: string, language: string, style: string) {
  return {
    title: `Study Guide: ${lesson}`,
    courseTitle: course,
    subject,
    introduction: `This lesson covers ${lesson} in the ${course} curriculum. It includes key ideas, examples, and practical notes to help you learn effectively.`,
    explanation: `### Overview\n\n${lesson} is an important topic in ${subject}. This study guide breaks down the main ideas into digestible steps and highlights the most relevant points for quick learning.`,
    keyPoints: [
      "Understand the main concept clearly.",
      "Review the examples and sample code.",
      "Practice the key ideas in your own editor."
    ],
    examples: [
      {
        title: "Example Overview",
        description: "A simple example demonstrating the topic clearly in action.",
        code: "/* Insert a simple code example relevant to the topic here. */"
      }
    ],
    diagram: {
      title: "Study Diagram",
      steps: [
        { label: "Step 1", description: "Introduce the concept." },
        { label: "Step 2", description: "Explain the core ideas." },
        { label: "Step 3", description: "Provide practical examples." }
      ]
    },
    summary: "This study guide gives you a strong foundation for the lesson and prepares you to apply the concepts in practice.",
    reviewQuiz: [
      {
        question: `What is the best first step when learning ${lesson}?`,
        options: ["Study the core concepts", "Skip the theory", "Memorize code without understanding", "Ignore examples"],
        correctAnswer: "Study the core concepts",
        explanation: "Understanding the core concepts first makes it easier to apply the topic correctly in practice."
      }
    ]
  };
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    return res.end("Method Not Allowed");
  }

  try {
    const { subject, courseTitle, lessonTitle, language, stylePreset } = await parseJsonBody(req);
    const guide = generateOfflineStudyNotes(
      subject || "Computer Science",
      courseTitle || "General Studies",
      lessonTitle || "Core Fundamentals",
      language || "English",
      stylePreset || "Academic"
    );

    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify(guide));
  } catch (err: any) {
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: "Failed to generate study guide" }));
  }
}
