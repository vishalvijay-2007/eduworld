import { Course } from "./types";

export const COURSES: Course[] = [
  {
    id: "fs-web",
    title: "Full Stack Web Development",
    category: "Web Development",
    description: "Master modern web building from frontend to backend with React, Node.js, Express, databases and Tailwind CSS.",
    duration: "24h",
    price: "₹49",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&auto=format&fit=crop&q=60",
    lessons: [
      { 
        title: "HTML5 & Semantic Web Structures", 
        duration: "45 mins", 
        description: "Learn how modern web layouts construct accessible page frames using semantic modules.",
        content: `### HTML5 & Semantic Web Structures Study Guide

Semantic HTML introduces clear meaning to a web page rather than just defining its appearance. By using semantic elements, you provide context to web browsers, screen readers, and search engines (SEO).

#### Key Structural Elements:
1. **\`<header>\`**: Defines a container for introductory content or a set of navigational links.
2. **\`<nav>\`**: Designated block of navigation links to prevent screen-reader confusion.
3. **\`<main>\`**: Specifies the unique, primary content of the document.
4. **\`<article>\`**: Represents a self-contained composition (e.g., blog post, news story).
5. **\`<section>\`**: Defines a generic thematic grouping of content.
6. **\`<aside>\`**: Identifies content marginally related to the main topic (e.g., sidebars).
7. **\`<footer>\`**: Represents the closing section of the page or section.

#### Why Semantic Markup Matters:
- **Accessibility (A11y)**: Screen readers use semantic nodes to navigate pages easily for visually impaired individuals.
- **Search Engine Optimization**: Search bots assign index weights based on structural relevance.
- **Maintainability**: Cleaner, organized layout frames that avoid nested "div soup" patterns.`
      },
      { 
        title: "CSS3 Flexbox, Grid, and Tailwind Styling", 
        duration: "1h 15m", 
        description: "Master responsive styling and utility-first page layout creation with confidence.",
        content: `### CSS3 Flexbox, Grid, and Tailwind CSS Tutorial

Modern CSS provides highly robust layout modules to establish complex, responsive web designs without floating elements.

#### 1. CSS Flexbox (One-Dimensional Layouts)
Ideal for aligning elements along a single row or column:
\`\`\`css
.container {
  display: flex;
  justify-content: space-between; /* Horizontal alignment */
  align-items: center;            /* Vertical alignment */
  flex-direction: row;            /* default */
}
\`\`\`

#### 2. CSS Grid (Two-Dimensional Layouts)
Perfect for complex grid alignments across rows and columns simultaneously:
\`\`\`css
.grid-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
\`\`\`

#### 3. Tailwind CSS (Utility-First Workflow)
Tailwind maps these features directly into fast utility classes:
- Flex layout: \`flex items-center justify-between gap-4\`
- Grid layout: \`grid grid-cols-1 md:grid-cols-3 gap-6\`
- Responsive modifiers: \`text-sm md:text-lg hover:text-indigo-400\``
      },
      { 
        title: "React State Management & Standard Hooks", 
        duration: "1h 30m", 
        description: "Understand components, state preservation, useEffect lifecycle control, and event bindings.",
        content: `### React State Management & Hooks Guide

React elements render dynamically in response to state updates. Hooks let you leverage functional components with lifecycles.

#### 1. Local State: \`useState\`
Stores mutable parameters that trigger UI re-renders on alteration:
\`\`\`jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
\`\`\`

#### 2. Side Effects: \`useEffect\`
Handles actions outside the direct render flow (e.g., API requests, sub-scriptions):
- **Empty dependency array \`[]\`**: Executes once upon component mounting.
- **State dependency array \`[count]\`**: Re-runs whenever the dependent value changes.
- **Cleanup function**: Always return a function to cancel event subscriptions or timers.

#### 3. Custom Hooks & Global State
- **Context API**: Distributes parameters globally without manual prop drilling down nested branches.`
      },
      { 
        title: "Node.js Server Build & API Deployments", 
        duration: "2h 10m", 
        description: "Assemble custom REST API handlers using Express, middleware wrappers, and JSON routing.",
        content: `### Node.js & Express API Development Blueprint

Node.js executes JavaScript on servers. Express is the default minimalist web framework used to build APIs.

#### 1. Creating a Basic Express App
\`\`\`javascript
const express = require('express');
const app = express();
const PORT = 3000;

// JSON Middleware
app.use(express.json());

// GET API endpoint
app.get('/api/v1/users', (req, res) => {
  res.json({ success: true, data: [{ id: 1, name: "Alice" }] });
});

app.listen(PORT, () => {
  console.log(\`Server listening on port \${PORT}\`);
});
\`\`\`

#### 2. REST API Guidelines
- **GET**: Retrieve records.
- **POST**: Create a new record.
- **PUT / PATCH**: Update existing records.
- **DELETE**: Remove records.

#### 3. Deployment Constraints
Ensure the app listens on \`0.0.0.0\` to route external container ingress ports correctly on cloud platforms like Cloud Run.`
      }
    ],
    quiz: [
      {
        question: "Which HTML element is used to define semantic navigation sections?",
        options: ["<nav>", "<section>", "<header>", "<ul>"],
        correctAnswer: "<nav>"
      },
      {
        question: "What does the 'npm' abbreviation represent in web dev ecosystems?",
        options: ["Node Package Manager", "Network Protocol Method", "Node Project Mapping", "New Program Matrix"],
        correctAnswer: "Node Package Manager"
      },
      {
        question: "Which React hook is optimally configured to manage asynchronous data side effects?",
        options: ["useEffect", "useState", "useMemo", "useRef"],
        correctAnswer: "useEffect"
      }
    ]
  },
  {
    id: "ds-ml",
    title: "Data Science & Machine Learning",
    category: "Data Science",
    description: "Analyze, visualize, and extract predictive models using robust Python libraries, Pandas, and Scikit-Learn.",
    duration: "32h",
    price: "₹69",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60",
    lessons: [
      { 
        title: "Python Basics for Data Processing", 
        duration: "1h", 
        description: "Familiarize yourself with listing collections, dictionary objects, and basic list comprehensions.",
        content: `### Python for Data Science Primer

Python is the premier language for AI due to its readability and rich statistical library ecosystem.

#### Essential Python Collections:
- **Lists**: Ordered, mutable arrays: \`data_points = [22, 45, 12, 89]\`
- **Dictionaries**: Key-value lookups: \`user = {"name": "Alice", "score": 98}\`
- **Tuples**: Immutable pairs: \`coordinates = (12.38, 77.59)\`
- **Sets**: Distinct unordered items: \`unique_ids = {101, 102, 103}\`

#### List Comprehensions (Clean Iterations):
Instead of writing nested loops:
\`\`\`python
# Standard loop
squared_evens = []
for x in range(10):
    if x % 2 == 0:
        squared_evens.append(x ** 2)

# Pythonic Comprehension
squared_evens = [x ** 2 for x in range(10) if x % 2 == 0]
\`\`\`

#### Key Libraries:
- **NumPy**: Vector arrays.
- **Pandas**: Structured data files.
- **Scikit-Learn**: Modeling and predictions.`
      },
      { 
        title: "Pandas DataFrames Manipulation", 
        duration: "1h 45m", 
        description: "Clean, filter, join, and aggregate massive csv files with programmatic index matching.",
        content: `### Structured Data Manipulation with Pandas

Pandas provides high-performance data structures: Series (1D) and DataFrames (2D tables).

#### Core Data Operations:
\`\`\`python
import pandas as pd

# Load dataset
df = pd.read_csv("students.csv")

# 1. Quick Inspection
print(df.head())     # First 5 rows
print(df.info())     # Column types & null counts

# 2. Filtering Rows
high_achievers = df[df["gpa"] > 3.8]

# 3. Filling Missing Values
df["age"] = df["age"].fillna(df["age"].mean())

# 4. Aggregating & Grouping
class_stats = df.groupby("major")["gpa"].mean()
\`\`\`

#### Selecting Columns:
- \`df.loc[:, "name"]\`: Label-based index selection.
- \`df.iloc[0:5, 0:2]\`: Integer-position-based slicing.`
      },
      { 
        title: "NumPy Arrays & Linear Algebra Arrays", 
        duration: "1h 20m", 
        description: "Vector math, matrices, dot products, and multi-dimensional tensor representations.",
        content: `### NumPy & Vectorized Linear Algebra

Standard Python lists are slow. NumPy arrays use contiguous C memory blocks to perform vector operations instantly.

#### Creating Arrays:
\`\`\`python
import numpy as np

# 1D Array
vec = np.array([1, 2, 3])

# 2D Matrix
mat = np.array([[1, 2], [3, 4]])

# High-Performance Arithmetic
scaled = vec * 2  # Broad-casted scaling [2, 4, 6]
\`\`\`

#### Core Matrix Math:
- **Dot Product**: \`np.dot(A, B)\` or \`A @ B\`
- **Transpose**: \`mat.T\`
- **Inverse Matrix**: \`np.linalg.inv(mat)\`

#### Broadcasting Rules:
Smaller arrays are implicitly stretched to match the dimensions of larger arrays during mathematical computations, avoiding expensive loop copying.`
      },
      { 
        title: "Supervised ML Regression & Classifier Models", 
        duration: "2h 40m", 
        description: "Configure Linear Regression, Decision Trees, and cross-validation techniques via Scikit-Learn.",
        content: `### Supervised Learning Foundations

Supervised learning maps inputs (\`X\`) to labeled targets (\`y\`) based on historical patterns.

#### 1. Linear Regression (Continuous Predictions)
Draws a best-fit hyperplane minimizing Mean Squared Error (MSE):
\`\`\`python
from sklearn.linear_model import LinearRegression

model = LinearRegression()
model.fit(X_train, y_train)
predictions = model.predict(X_test)
\`\`\`

#### 2. Classification (Discrete Categories)
Identifies boundaries to separate categories (e.g. Fraud / Safe):
- **Logistic Regression**: Outputs probability values between 0 and 1.
- **Decision Trees**: Hierarchical question nodes splitting features.

#### 3. Evaluation Metrics:
- **Regression**: Mean Absolute Error (MAE), Root Mean Squared Error (RMSE).
- **Classification**: Accuracy, Precision, Recall, F1-Score.`
      }
    ],
    quiz: [
      {
        question: "Which data manipulation library uses DataFrames as its structural centerpiece?",
        options: ["Pandas", "Matplotlib", "RequestJS", "BeautifulSoup"],
        correctAnswer: "Pandas"
      },
      {
        question: "What machine learning category involves training on unlabeled datasets?",
        options: ["Unsupervised Learning", "Supervised Learning", "Linear Regression", "Reinforcement Learning"],
        correctAnswer: "Unsupervised Learning"
      }
    ]
  },
  {
    id: "rn-mobile",
    title: "React Native - Mobile Apps",
    category: "Mobile App",
    description: "Launch native iOS and Android apps using a premium consolidated codebase built entirely in React.",
    duration: "20h",
    price: "₹59",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&auto=format&fit=crop&q=60",
    lessons: [
      { 
        title: "Introduction to React Native Core Shells", 
        duration: "50 mins", 
        description: "Install Expo CLI and compare core primitives against standard html tags.",
        content: `### React Native Core Mobile Shells

React Native compiles JavaScript components directly into native platform widgets, delivering identical performance to native Swift or Kotlin structures.

#### Primitives Comparison:
| HTML / Web | React Native | Description |
|---|---|---|
| \`<div>\` | \`<View>\` | Container element supporting Flexbox. |
| \`<span>\` or \`<p>\` | \`<Text>\` | Renders plain text labels on screen. |
| \`<img>\` | \`<Image>\` | Displays remote or local asset images. |
| \`<ul>\` or \`<li>\` | \`<FlatList>\` | Renders a high-performance recycled scroll list. |

#### Building an Expo App:
Expo provides a pre-configured toolkit to run React Native applications easily on actual mobile devices:
\`\`\`jsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text>Hello from native code!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
\`\`\``
      },
      { 
        title: "StyleSheet API & Native Animations", 
        duration: "1h 10m", 
        description: "Apply styles, handle device dimensions, and use the Animated component thread.",
        content: `### Styling & Performance Animations in React Native

Mobile screens do not use cascading CSS stylesheets. Instead, styles are calculated programmatically.

#### StyleSheet API Best Practices:
1. Always use \`StyleSheet.create\` to ensure style references are sent over the JS-native bridge only once.
2. React Native defaults exclusively to Flexbox for layouts, with \`flexDirection\` defaulting to \`column\`.
3. Use relative dimension multipliers rather than hardcoded pixel variables:
\`\`\`javascript
import { Dimensions } from 'react-native';
const { width } = Dimensions.get('window');
\`\`\`

#### Fluid Animations:
React Native provides an \`Animated\` API to perform fluid UI transitions:
- **useNativeDriver: true**: Offloads animations directly to the native OS thread, entirely bypassing JavaScript thread bottlenecks for maximum smoothness.`
      },
      { 
        title: "React Navigation Integration", 
        duration: "1h 35m", 
        description: "Integrate flexible custom screen route hierarchies using Stack and Tab navigators gracefully.",
        content: `### Custom Mobile Routing with React Navigation

Mobile apps do not use web URL paths. Instead, screens are organized as navigation stacks.

#### Navigation Models:
1. **Stack Navigator**: Pushes and pops screens like a stack of cards (e.g. clicking a product to view details).
2. **Bottom Tab Navigator**: Standard permanent bottom menu buttons.
3. **Drawer Navigator**: Sliding side-menus.

#### Implementation Template:
\`\`\`jsx
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Details" component={DetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
\`\`\``
      }
    ],
    quiz: [
      {
        question: "What equivalent reactive element represents a <div> inside React Native?",
        options: ["View", "Text", "DivNative", "ScrollView"],
        correctAnswer: "View"
      }
    ]
  },
  {
    id: "adv-js",
    title: "Advanced JavaScript",
    category: "Web Development",
    description: "Understand closure bindings, prototypal inheritance chains, async promises, generators, and event loop cycles.",
    duration: "16h",
    price: "₹39",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=600&auto=format&fit=crop&q=60",
    lessons: [
      { 
        title: "Understanding Closures & Lexical Environments", 
        duration: "1h", 
        description: "See how functions capture external parent values within scope bounds.",
        content: `### JavaScript Closures & Lexical Scoping

A closure is the combination of a function bundled together with references to its surrounding state (the lexical environment).

#### Lexical Scope
Lexical scope is determined when the code is compiled, defining where variables can be accessed based on physical nesting structure.

#### Creating a Closure:
\`\`\`javascript
function createCounter() {
  let count = 0; // Private state variable
  
  return {
    increment() {
      count++;
      return count;
    },
    decrement() {
      count--;
      return count;
    }
  };
}

const counter = createCounter();
console.log(counter.increment()); // 1
console.log(counter.increment()); // 2
// 'count' variable is securely hidden and cannot be accessed externally!
\`\`\`

#### Typical Real-world Use Cases:
- **Data Encapsulation**: Emulating private class variables.
- **Function Factories**: Dynamically configuring pre-set utility functions.
- **Event Listeners**: Preserving state variables during browser event handlers.`
      },
      { 
        title: "The JS Event Loop & Callbacks Queue", 
        duration: "1h 20m", 
        description: "Follow microtasks, macrotasks, setTimeouts, and UI rendering prioritize passes.",
        content: `### Demystifying the JavaScript Event Loop

JavaScript is a single-threaded language, meaning it can only execute a single operation at any given moment. The Event Loop enables non-blocking asynchronous actions.

#### Core Architectural Blocks:
1. **Call Stack**: Executes synchronous operations sequentially.
2. **Web APIs**: Browser threads handling async operations (e.g. network requests, DOM click events, setTimeout).
3. **Microtask Queue**: High-priority async callbacks (e.g. Promises, queueMicrotask).
4. **Callback Queue (Macrotask)**: Low-priority async callbacks (e.g. setTimeout, setInterval).

#### Execution Pipeline Order:
1. Complete all synchronous tasks on the Call Stack.
2. Execute **EVERY** callback waiting in the Microtask Queue until empty.
3. Permit the browser to perform UI re-renders if required.
4. Take the **first** pending callback from the Macrotask Queue and run it.
5. Repeat.`
      },
      { 
        title: "Prototypal Inheritance Engines", 
        duration: "1h 15m", 
        description: "Inspect class blueprints, prototype delegates, shadow properties, and native constructors.",
        content: `### Prototypal Inheritance in JavaScript

JavaScript is a classless, prototype-based object language. Objects directly inherit properties from other objects via prototype reference links.

#### The Prototype Chain:
Every JS object possesses a hidden link (\`[[Prototype]]\` or \`__proto__\`) targeting its parent prototype:
\`\`\`javascript
const animal = {
  eats: true,
  walk() {
    console.log("Animal walking...");
  }
};

const rabbit = Object.create(animal); // Rabbit inherits from Animal
rabbit.walk(); // "Animal walking..."
console.log(rabbit.eats); // true
\`\`\`

#### Modern Classes vs. Prototypes:
ES6 \`class\` definitions are syntactical sugar compiled directly into functional prototypal structures:
- \`super()\` triggers parent function constructor delegates.
- Methods defined inside classes are attached directly to \`ConstructorFunction.prototype\` to optimize system memory footprint.`
      }
    ],
    quiz: [
      {
        question: "Which console execution handles asynchronous microtasks first in JavaScript?",
        options: ["Promise callbacks", "setTimeout callbacks", "setInterval routines", "Fetch headers"],
        correctAnswer: "Promise callbacks"
      }
    ]
  },
  {
    id: "dig-mkt",
    title: "Digital Marketing Masterclass",
    category: "Business",
    description: "Drive target leads to your landing page using search engine optimization, content ads, social handles, and emails.",
    duration: "28h",
    price: "₹45",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=60",
    lessons: [
      { 
        title: "SEO Keywords Planning & Rank Optimization", 
        duration: "1h 10m", 
        description: "Understand page indexing, backlink anchors, and standard copy optimizations.",
        content: `### Search Engine Optimization (SEO) Foundations

SEO is the strategic craft of aligning your online content to rank organically on top search engines like Google.

#### 1. Core Strands of SEO:
- **On-Page SEO**: Optimizing HTML headings, keywords, meta tags, and structured semantic page layouts.
- **Off-Page SEO**: Earning authoritative external links (backlinks) from reputable websites to signal trustworthiness.
- **Technical SEO**: Guaranteeing fast page load speeds, active sitemaps, SSL certificates, and optimized mobile scaling.

#### 2. Key Keyword Selection Metrics:
- **Search Volume**: The raw number of monthly searches for a given keyword.
- **Keyword Difficulty**: How competitive the keyword is.
- **Search Intent**: Why the user is searching (Informational, Transactional, Navigational).`
      },
      { 
        title: "Google Analytics & Traffic Attribution", 
        duration: "1h 25m", 
        description: "Understand how website analytics, referral links, UTM parameters, and conversions are measured and logged.",
        content: `### Analytics & Traffic Attribution Metrics

You cannot optimize what you do not measure. Google Analytics measures digital traffic flows.

#### Vital Web Analytics Definitions:
- **Session**: A group of user interactions taking place on your website within a specific timeframe (defaults to 30 mins).
- **Bounce Rate**: The percentage of users who leave the page after viewing only a single screen.
- **Conversion Rate**: The percentage of visits resulting in a desired action (e.g. buying a product, signing up for an email newsletter).

#### UTM Tracking Parameters:
Appended to URLs to attribute specific traffic sources accurately:
\`\`\`
https://yoursite.com/?utm_source=facebook&utm_medium=cpc&utm_campaign=summer_sale
\`\`\`
- **utm_source**: Referral source (e.g. \`newsletter\`, \`google\`).
- **utm_medium**: Marketing channel (e.g. \`email\`, \`cpc\`, \`social\`).`
      },
      { 
        title: "Paid Search Campaigns & Direct Conversion Ads", 
        duration: "1h 50m", 
        description: "Discover click-through models, setting up search campaigns, optimization of ad copy, and monitoring budget efficiency.",
        content: `### Paid Search Advertising & Cost-Per-Click Models

Paid search uses bidding platforms to place advertisements directly at the top of relevant search result lists.

#### Pay-Per-Click (PPC) Pricing Calculations:
- **CTR (Click-Through Rate)**: \`(Clicks / Impressions) * 100\`
- **CPC (Cost Per Click)**: Total ad cost divided by total clicks.
- **ROAS (Return on Ad Spend)**: \`Total Revenue / Total Ad Budget\`

#### Structuring an Ad Campaign:
1. **Ad Groups**: Thematic groupings targeting narrow keyword families.
2. **Ad Copy**: Compelling headlines paired with a strong Call-To-Action (CTA).
3. **Negative Keywords**: Prevent waste by excluding non-purchasing queries (e.g., filtering out "free" if you sell a premium product).`
      }
    ],
    quiz: [
      {
        question: "What does SEO stand for?",
        options: ["Search Engine Optimization", "Site Execution Outline", "Social Email Operations", "Standard Engine Orbit"],
        correctAnswer: "Search Engine Optimization"
      }
    ]
  },
  {
    id: "ux-ui",
    title: "UI/UX Design Fundamentals",
    category: "UI/UX Design",
    description: "Build clean, cohesive interfaces through color theory, responsive layouts, typography pairings, and prototyping in Figma.",
    duration: "18h",
    price: "₹44",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=600&auto=format&fit=crop&q=60",
    lessons: [
      { 
        title: "The Rules of Grid Layouts & Visual Flow", 
        duration: "1h", 
        description: "Apply standard 12-column frameworks, handle alignments, padding rhythm, and responsive breakdowns.",
        content: `### Layout Grid Systems & Typography Rhythm

Great UI is defined by spatial organization, directing the user's eye naturally down the screen.

#### 12-Column Responsive Layouts:
Standard web applications align visual cards along vertical columns to adapt dynamically to all screen widths:
- **Desktop**: 12 columns.
- **Tablet**: 8 columns.
- **Mobile**: 4 columns.

#### Key Typography Principles:
- **Tracking (Letter-spacing)**: Increase tracking for tiny uppercase tags, reduce tracking for massive display headings to prevent word fragmentation.
- **Hierarchy**: Use size, color contrast, and thickness to emphasize important headers first.
- **F & Z Focal Scanning**: Place primary call-to-actions along natural scanning paths of the human eye.`
      },
      { 
        title: "Figma High-Fidelity Components & Auto-Layout", 
        duration: "1h 45m", 
        description: "Establish scalable master symbols, flexible padding frames, and instant active variables.",
        content: `### Master Figma Components & Auto-Layout Methods

Figma has revolutionized UI design through rapid prototyping features.

#### Auto-Layout Principles:
Auto-layout removes fixed-pixel coordinates, letting design boxes scale dynamically to accommodate changing content:
- **Hug Contents**: The container shrinks to match child elements.
- **Fill Container**: The container stretches to fill all available space.
- **Padding & Gap**: Set responsive margins and gaps.

#### Scalable Master Components:
1. Design a button once, configure it as a Master Component.
2. Use **Variants** to establish states (e.g. Default, Hover, Focused, Disabled).
3. Updating the Master component instantly updates all instances.`
      },
      { 
        title: "Design Systems & Figma Interactive Prototyping", 
        duration: "1h 30m", 
        description: "Build adaptive design systems, shared color and typography tokens, and high-fidelity interactive prototype views.",
        content: `### High-Fidelity Interactive Prototyping in Figma

A design system is a single source of truth containing standardized UI components and tokens.

#### 1. Design Tokens:
Translate visual properties into reusable variables:
- Color tokens: \`--color-primary-500: #3b82f6\`
- Spacing tokens: \`--spacing-md: 16px\`

#### 2. Prototyping Connections:
Link static screens together using standard action-triggers:
- **On Click**: Change screen state.
- **While Hovering**: Trigger tooltip opacity.
- **Smart Animate**: Intelligently morph elements between frames with identical layer names.`
      }
    ],
    quiz: [
      {
        question: "Which visual guideline describes placing elements to capture natural focal scanning patterns?",
        options: ["Reading F or Z patterns", "Symmetric Balance", "Monochromatic Gradient", "Negative Space Theory"],
        correctAnswer: "Reading F or Z patterns"
      }
    ]
  },
  {
    id: "cloud-devops",
    title: "Cloud Computing & DevOps",
    category: "Web Development",
    description: "Learn cloud virtualization, deploy modular container environments, and set up continuous automated pipelines.",
    duration: "22h",
    price: "₹55",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=600&auto=format&fit=crop&q=60",
    lessons: [
      { 
        title: "Cloud Fundamentals & Architecture", 
        duration: "1h", 
        description: "Virtualization, serverless infrastructure, load balancing, AWS/GCP resource groups.",
        content: `### Cloud Computing Fundamentals

Cloud computing replaces physical on-premise servers with flexible on-demand computational resources hosted by cloud hyperscalers (e.g. AWS, Google Cloud, Microsoft Azure).

#### Cloud Service Categories:
1. **IaaS (Infrastructure as a Service)**: Rent virtual servers and networking configurations (e.g. EC2 instances, Compute Engine).
2. **PaaS (Platform as a Service)**: Deploy code without configuring standard server operating systems (e.g. Elastic Beanstalk, App Engine).
3. **SaaS (Software as a Service)**: End-user software applications (e.g. Google Drive, Slack).

#### Architectural Building Blocks:
- **Virtual Machines (VMs)**: Hypervisor-managed slice of shared underlying physical CPU and memory cores.
- **Serverless**: Code executing dynamically on demand, scaling to zero instantly when idle.
- **Load Balancers**: Evenly distributes web traffic among multiple server instances to guarantee system availability.`
      },
      { 
        title: "Docker Containers & Isolation", 
        duration: "1h 30m", 
        description: "Containerization vs Virtual Machines, Dockerfile configurations, building layered custom images.",
        content: `### Containerization and Isolation with Docker

Virtual machines isolate whole operating systems, which is resource-heavy. Docker containers isolate individual applications, sharing the host OS kernel for lightweight, near-instant booting.

#### Core Docker Primitives:
- **Dockerfile**: Text blueprint of commands to compile a Docker Image.
- **Image**: Read-only snapshot of compiled binaries and configuration parameters.
- **Container**: Active, running instance of an Image.

#### Writing a Dockerfile Template:
\`\`\`dockerfile
# Use lightweight Node environment
FROM node:18-alpine

# Set directory inside container
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code and build
COPY . .
RUN npm run build

# Expose target ingress port
EXPOSE 3000

# Start server
CMD ["node", "server.js"]
\`\`\``
      },
      { 
        title: "CI/CD Pipelines & Continuous Deployment", 
        duration: "1h 40m", 
        description: "GitHub Actions, unit test verification, automated deployment triggers, rollback procedures.",
        content: `### Continuous Integration & Continuous Deployment (CI/CD)

CI/CD automation guarantees that manual developer code updates are safely tested and shipped to production servers without service disruption.

#### 1. Continuous Integration (CI):
Developers push code updates multiple times a day. Automated tasks run:
- Code linter audits.
- Type compilation audits.
- Automated unit test suites.

#### 2. Continuous Deployment (CD):
Once tests succeed, the pipeline compiles the updated code into a Docker image, pushes it to an image repository, and updates the active cloud environment.

#### 3. GitHub Actions Blueprint:
\`\`\`yaml
name: Deploy Pipeline
on:
  push:
    branches: [ main ]

jobs:
  test-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm run test
      - run: npm run build
\`\`\``
      }
    ],
    quiz: [
      {
        question: "Which technology isolates processes at the OS level while sharing the host kernel?",
        options: ["Docker Containers", "Virtual Machines", "Hypervisors", "Load Balancers"],
        correctAnswer: "Docker Containers"
      }
    ]
  },
  {
    id: "cyber-security",
    title: "Cybersecurity & Ethical Hacking",
    category: "Cybersecurity",
    description: "Learn to secure networks, perform vulnerability assessments, and understand penetration testing standards.",
    duration: "20h",
    price: "₹39",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop&q=60",
    lessons: [
      {
        title: "Introduction to Penetration Testing",
        duration: "1h",
        description: "Understanding ethical hacking phases, scoping, rules of engagement, and target footprinting.",
        content: `### Introduction to Penetration Testing

Penetration testing (ethical hacking) is the practice of testing a computer system, network, or web application to find security vulnerabilities that an attacker could exploit.

#### Phases of Ethical Hacking:
1. **Reconnaissance (Information Gathering)**: Gathering target intelligence (IP addresses, open ports, software versions).
2. **Scanning**: Using active tools (like Nmap) to discover live systems and services.
3. **Gaining Access**: Exploiting identified vulnerabilities to gain system access.
4. **Maintaining Access**: Establishing a persistent presence (e.g., backdoor) safely.
5. **Covering Tracks & Reporting**: Documenting findings for the client and restoring systems to their original state.

#### Rules of Engagement:
Always ensure you have explicit, written authorization before testing any system. Unauthorized testing is illegal.`
      },
      {
        title: "Network Security & Firewalls",
        duration: "1h 15m",
        description: "Configure packet filters, intrusion detection systems, and monitor network traffic flows.",
        content: `### Network Security & Firewalls

Securing the network perimeter is the first line of defense against external cyber threats.

#### Key Concepts:
- **Firewall**: A device that filters incoming and outgoing network traffic based on predefined security rules.
- **IDS/IPS (Intrusion Detection/Prevention Systems)**: Monitors network traffic for malicious signatures or anomalies and alerts or blocks them.
- **VPN (Virtual Private Network)**: Encrypts network traffic over public infrastructures to ensure confidentiality.`
      },
      {
        title: "Web Application Security & OWASP Top 10",
        duration: "1h 45m",
        description: "Learn about injection flaws, broken authentication, cross-site scripting, and secure coding.",
        content: `### Web Application Security & OWASP Top 10

The Open Web Application Security Project (OWASP) maintains a consensus list of the most critical security risks to web applications.

#### Top Injection Vulnerabilities:
1. **SQL Injection (SQLi)**: Injecting malicious SQL statements into input fields to bypass authentication or extract raw database rows.
2. **Cross-Site Scripting (XSS)**: Injecting malicious scripts into trusted websites to execute inside user browsers.
3. **Broken Authentication**: Compromised session identifiers or credential brute-forcing.`
      }
    ],
    quiz: [
      {
        question: "Which OWASP vulnerability involves executing malicious scripts inside a user's browser?",
        options: ["SQL Injection", "Cross-Site Scripting (XSS)", "Buffer Overflow", "Broken Access Control"],
        correctAnswer: "Cross-Site Scripting (XSS)"
      }
    ]
  }
];
