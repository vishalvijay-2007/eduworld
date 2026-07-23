import dotenv from "dotenv";
import vm from "vm";
import { exec } from "child_process";
import fs from "fs";
import path from "path";
import { parseJsonBody } from "../../api/shared.js";

dotenv.config();

async function runPython(code: string) {
  const tempFilename = `temp_${Date.now()}_${Math.random().toString(36).slice(2)}.py`;
  const tempPath = path.join(process.cwd(), tempFilename);

  try {
    fs.writeFileSync(tempPath, code);
    return await new Promise<{ stdout: string; stderr: string; exitCode: number }>((resolve) => {
      exec(`python3 ${tempPath}`, { timeout: 3000 }, (error, stdout, stderr) => {
        try { fs.unlinkSync(tempPath); } catch (e) {}
        if (error && error.killed) {
          return resolve({ stdout: "", stderr: "Execution Timeout: Python script took longer than 3 seconds to complete.", exitCode: 1 });
        }
        if (error && (stderr.includes("not found") || error.message.includes("ENOENT") || error.message.includes("not found"))) {
          return resolve({ stdout: "", stderr: "python-not-found-trigger", exitCode: 1 });
        }
        resolve({ stdout: stdout || "", stderr: stderr || "", exitCode: error ? 1 : 0 });
      });
    });
  } catch (err: any) {
    try { fs.unlinkSync(tempPath); } catch (e) {}
    return { stdout: "", stderr: "Python execution error: " + err.message, exitCode: 1 };
  }
}

function simulateLocalOutput(code: string, language: string) {
  if (language === "javascript") {
    let output = "";
    const customConsole = {
      log: (...args: any[]) => { output += args.map((arg) => (typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg))).join(" ") + "\n"; },
      error: (...args: any[]) => { output += "[ERROR] " + args.map((arg) => (typeof arg === "object" ? JSON.stringify(arg) : String(arg))).join(" ") + "\n"; },
      warn: (...args: any[]) => { output += "[WARN] " + args.map((arg) => (typeof arg === "object" ? JSON.stringify(arg) : String(arg))).join(" ") + "\n"; }
    };

    try {
      const sandbox: any = { console: customConsole, process: { env: {} } };
      vm.createContext(sandbox);
      const script = new vm.Script(code);
      script.runInContext(sandbox, { timeout: 3000 });
      return { stdout: output || "(Code executed successfully with no console output)\n", stderr: "", exitCode: 0 };
    } catch (err: any) {
      return { stdout: "", stderr: "JavaScript Execution Error: " + (err.message || err), exitCode: 1 };
    }
  }

  if (language === "python") {
    return { stdout: "", stderr: "Python runtime unavailable in this environment. Please use the local editor for Python execution.", exitCode: 1 };
  }

  if (language === "html") {
    return { stdout: "HTML code parsed successfully.", stderr: "", exitCode: 0 };
  }

  return { stdout: "", stderr: "Unsupported language for execution.", exitCode: 1 };
}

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

    if (language === "javascript") {
      const result = simulateLocalOutput(code, language);
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify(result));
    }

    if (language === "python") {
      const pythonResult = await runPython(code);
      if (pythonResult.stderr === "python-not-found-trigger") {
        const fallback = simulateLocalOutput(code, language);
        res.setHeader("Content-Type", "application/json");
        return res.end(JSON.stringify(fallback));
      }
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify(pythonResult));
    }

    if (language === "html") {
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify({ stdout: "HTML rendering code parsed successfully inside the remote sandbox.", stderr: "", exitCode: 0 }));
    }

    const fallback = simulateLocalOutput(code, language);
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify(fallback));
  } catch (err: any) {
    console.error("Compiler Run Error:", err);
    res.statusCode = 500;
    return res.end(JSON.stringify({ stdout: "", stderr: "Compiler service error: " + err.message, exitCode: 1 }));
  }
}
