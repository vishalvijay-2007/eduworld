import dotenv from "dotenv";
import { parseJsonBody } from "../../api/shared.js";

dotenv.config();

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    return res.end("Method Not Allowed");
  }

  try {
    const { code, language } = await parseJsonBody(req);
    if (!code) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: "Code content is empty" }));
    }

    const explanation = `### Code Analysis\nThis is a standard ${language} source file.\n\n#### Highlights:\n- Lines of code: ${code.split("\n").length}.\n- Primary language: ${language}.\n- Review the structure and check for syntax and runtime logic.\n\n#### Advice:\n- Keep functions small and readable.\n- Use console output or print statements to verify behavior.\n- If this is Python, make sure indentation is consistent.\n- If this is JavaScript, watch for undefined variables and missing return values.\n\n*Tip: Use the code runner to test changes and observe output in real time.*`;

    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ explanation }));
  } catch (err: any) {
    console.error("Compiler Explain Error:", err);
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: "Failed to analyze code." }));
  }
}
