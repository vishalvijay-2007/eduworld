import dotenv from "dotenv";
import { parseJsonBody } from "../shared.js";

dotenv.config();

function generateOfflineCourse(topic: string) {
  return {
    course: {
      id: `ai-gen-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: `${topic} Masterclass`,
      category: "General",
      description: `A fast-paced, learner-friendly course designed to help you master ${topic} quickly and confidently.`,
      duration: "8h",
      price: "₹39",
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=60",
      lessons: [
        {
          title: `Introduction to ${topic}`,
          duration: "45 mins",
          description: `Understand the fundamentals of ${topic}.`,
          content: `Learn the basic concepts, why ${topic} matters, and how it is used in real projects.`
        },
        {
          title: `Hands-on ${topic} Practice`,
          duration: "1h",
          description: `Build practical examples and strengthen your skills.`,
          content: `Work through guided exercises to apply the key ideas step-by-step.`
        },
        {
          title: `Review and Next Steps`,
          duration: "35 mins",
          description: `Summarize what you learned and where to go next.`,
          content: `Explore advanced resources and practical tips for continued improvement.`
        }
      ],
      quiz: [
        {
          question: `What is the main goal of learning ${topic}?`,
          options: [
            "To build useful solutions quickly",
            "To memorize code without practice",
            "To avoid learning modern tools",
            "To write confusing software"
          ],
          correctAnswer: "To build useful solutions quickly"
        }
      ]
    },
    isGeneratedByAI: true
  };
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    return res.end("Method Not Allowed");
  }

  try {
    const { topic } = await parseJsonBody(req);
    if (!topic || !topic.trim()) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: "Please enter a valid course topic." }));
    }

    const payload = generateOfflineCourse(topic.trim());
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify(payload));
  } catch (err: any) {
    console.error("Courses Generate Error:", err);
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: "Failed to generate a course." }));
  }
}
