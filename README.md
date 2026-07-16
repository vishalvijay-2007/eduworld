# Eduworld - Interactive AI-Powered Learning Platform 🚀

Eduworld is a full-stack, state-of-the-art virtual classroom and learning platform that brings together AI-driven tutor support, active sandbox developer compilers, certification evaluations, and interactive multimedia features into a single cohesive experience.

---

## 🌟 Key Features & Functional Modules

1. **Student AI Chatbot Assistant (EduBot)**
   * Accessible as both an inline view and a persistent widget.
   * Leverages server-side Gemini AI models (`gemini-3.5-flash`) for real-time tutoring, computer science queries, and code snippets.
   * Automatically falls back to high-fidelity simulated responses if an API key is not supplied.

2. **AI Avatar Teacher & Soundboard Hub**
   * High-fidelity virtual classroom with customizable study vibes and focus backgrounds.
   * Real-time interactive AI Professor chat with voice-interactive synthesizers.
   * Live whiteboards with visual tracking and study companion notes.

3. **Multi-Language Translator System**
   * Seamless in-app translation for lessons, quizzes, dashboards, and chat engines.
   * Supports English, Tamil, Hindi, Korean, Japanese, Spanish, and French.
   * Uses an intelligent translation server-side API or quick client-side dictionary lookups.

4. **Software Compiler Sandbox**
   * Multi-language web IDE (Python, JavaScript, C, HTML/CSS).
   * Safe virtual simulation environment with detailed standard input/output formatting.
   * Integrated AI Code Reviewers that diagnose syntax issues, offer optimization tips, and suggest modern styling rules.

5. **Certification Exams & Secure Proctoring**
   * Robust test verification with auto-generated secure OTPs sent to virtual student email files.
   * Interactive multiple-choice certifications featuring real-time timers and progress bars.
   * Secure full-screen proctor system that logs academic integrity alerts if focus is shifted.

6. **Interactive Courses & Curriculum Builder**
   * Curated educational courses covering Frontend Dev, Python Data Science, and Web Security.
   * Auto-generate dynamic new custom lessons on-demand with intelligent AI curriculum compilers.

7. **Automatic Lesson PDF Generator**
   * Generate beautifully styled academic PDFs containing full lesson documentation, interactive sandbox exercises, and quiz answers on-the-fly.
   * Standard downloads or clipboard copying options.

8. **Billing & Sandbox Payment Gateway**
   * Simulated secure payment checkout gateway with instant invoice generators.
   * Custom receipt printing triggers.

9. **Attendance Tracker & Log Managers**
   * Weekly interactive calendars with sign-in logs and visual streak trackers.
   * Fully exportable attendance logs.

---

## 💻 Local Development Setup

Get Eduworld running on your local machine or inside VS Code in seconds.

### Prerequisites
* **Node.js**: Version 18 or higher is recommended.
* **npm**: Managed automatically by Node.

### Installation Steps

1. **Clone or Extract the Workspace**:
   Ensure you are in the project's root directory containing `package.json`.

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   * Create a `.env` file in the root directory (you can copy `.env.example`).
   ```bash
   cp .env.example .env
   ```
   * Open `.env` and configure your credentials:
     ```env
     GEMINI_API_KEY="your_actual_gemini_api_key"
     APP_URL="https://vishalvijay-2007.github.io/Eduworld/"
     ```
     *(Note: If `GEMINI_API_KEY` is omitted, the platform will automatically run in high-fidelity **Simulation Mode** so you can test all features without needing an active key!)*

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```

5. **Access the Application**:
   * The terminal will display the localhost link:
     ```
     Server running on http://localhost:3000
     ```
   * Open [http://localhost:3000](http://localhost:3000) in your web browser. All pages and APIs will load successfully.

---

## 🛠️ Build and Production Execution

Eduworld utilizes an advanced, high-performance compilation pipeline to ensure it runs optimally on any host:

```bash
# Clean previous builds
npm run clean

# Build frontend and compile the server bundle
npm run build

# Start the optimized production server
npm run start
```

### Under the Hood: Why the esbuild Bundle Matters
In `package.json`, the `"build"` script is configured as:
```json
"build": "vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs"
```
* **Vite** builds the React frontend static assets into `dist/`.
* **esbuild** packages the Express backend `server.ts` into a self-contained, high-performance CommonJS file at `dist/server.cjs`.
* This completely eliminates runtime ES module resolution issues, avoids dependency path differences between host machines, and allows instant startup in cloud containers (like Docker, Railway, or Render).

---

## 🚀 Public Cloud Deployment Guide

Eduworld is 100% production-ready and can be deployed seamlessly to any major cloud provider.

### 1. Deploying to Railway (Recommended)
Railway is the fastest option for full-stack Node.js servers:
1. Connect your GitHub repository to [Railway](https://railway.app).
2. Click **New Project** -> **Deploy from GitHub**.
3. Railway will automatically detect the `package.json` file.
4. Go to the **Variables** tab in your Railway service and add:
   * `GEMINI_API_KEY` = `(Your API Key)`
   * `NODE_ENV` = `production`
5. Railway will run `npm run build` followed by `npm run start`. It will automatically expose port `3000` to a secure public `https://...` domain.

### 2. Deploying to Render
Render is perfect for hosting full-stack services:
1. Go to [Render](https://render.com) and click **New** -> **Web Service**.
2. Connect your GitHub repository.
3. Configure the following settings:
   * **Runtime**: `Node`
   * **Build Command**: `npm run build`
   * **Start Command**: `npm run start`
4. In the **Environment** section, add your variables:
   * `GEMINI_API_KEY` = `(Your API Key)`
   * `NODE_ENV` = `production`
5. Render will build and start the service on port `3000` and provision a secure public HTTPS endpoint automatically.

### 3. Deploying to Vercel (SPA-Only mode with server proxying)
To host the frontend on Vercel:
1. Ensure your API routes point to a hosted backend service, or use Vercel Serverless Functions.
2. For convenience, a pre-configured `vercel.json` file can be added to direct Vercel's CDN routes.

---

## 🔒 Security & Stability Design

* **Secure Secrets Management**: All high-value credentials (like the `GEMINI_API_KEY` and mail SMTP credentials) reside strictly server-side. They are never transmitted or exposed to client-side bundles or browser console inspectors.
* **Resilient Failover API Handlers**: All API endpoints gracefully intercept faults. For example, if a Gemini prompt exceeds speed/quota caps or is missing, the backend auto-switches to robust simulated context engines to prevent blank screens or crashes.
* **Academic Evaluation Sandbox**: Secure sandbox modules and OTP passcodes lock active tests, protecting system evaluation boundaries.
