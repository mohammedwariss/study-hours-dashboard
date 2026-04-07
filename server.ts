import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = path.join(process.cwd(), "data.json");

// Define types
interface StudentData {
  id: string;
  prevHours: number;
  prevPercentage: number;
  currentHours: number;
  currentPercentage: number;
}

// --- Data Storage Logic ---
function loadData(): StudentData[] {
  if (fs.existsSync(DATA_FILE)) {
    const rawData = fs.readFileSync(DATA_FILE, "utf-8");
    try {
      return JSON.parse(rawData);
    } catch (e) {
      return [];
    }
  }
  return [];
}

function saveData(data: StudentData[]) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// --- Statistical Processing Logic ---
function calculateMean(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((sum, val) => sum + val, 0) / arr.length;
}

function calculateCorrelation(x: number[], y: number[]): number {
  if (x.length === 0 || y.length === 0 || x.length !== y.length) return 0;
  
  const meanX = calculateMean(x);
  const meanY = calculateMean(y);
  
  let numerator = 0;
  let denomX = 0;
  let denomY = 0;
  
  for (let i = 0; i < x.length; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    numerator += dx * dy;
    denomX += dx * dx;
    denomY += dy * dy;
  }
  
  if (denomX === 0 || denomY === 0) return 0;
  return numerator / Math.sqrt(denomX * denomY);
}

function calculateRegression(x: number[], y: number[]) {
  if (x.length === 0 || y.length === 0 || x.length !== y.length) {
    return { slope: 0, intercept: 0 };
  }
  
  const meanX = calculateMean(x);
  const meanY = calculateMean(y);
  
  let numerator = 0;
  let denominator = 0;
  
  for (let i = 0; i < x.length; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    numerator += dx * dy;
    denominator += dx * dx;
  }
  
  const slope = denominator !== 0 ? numerator / denominator : 0;
  const intercept = meanY - slope * meanX;
  
  return { slope, intercept };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // --- API Routes ---
  app.get("/api/students", (req, res) => {
    const data = loadData();
    res.json(data);
  });

  app.post("/api/students", (req, res) => {
    const newStudent = req.body;
    newStudent.id = uuidv4().substring(0, 8);
    
    const data = loadData();
    data.push(newStudent);
    saveData(data);
    
    res.status(201).json({ message: "Student added successfully", student: newStudent });
  });

  app.delete("/api/students/:id", (req, res) => {
    const studentId = req.params.id;
    let data = loadData();
    data = data.filter(s => s.id !== studentId);
    saveData(data);
    
    res.status(200).json({ message: "Student deleted successfully" });
  });

  app.get("/api/analytics", (req, res) => {
    const students = loadData();
    
    if (students.length === 0) {
      return res.status(400).json({ error: "No data available for analysis" });
    }

    const currentHours = students.map(s => s.currentHours);
    const currentPercents = students.map(s => s.currentPercentage);
    const prevHours = students.map(s => s.prevHours);
    const prevPercents = students.map(s => s.prevPercentage);

    // 1. Calculate Probability of Improvement
    const improvedCount = students.filter(s => s.currentHours > s.prevHours && s.currentPercentage > s.prevPercentage).length;
    const probability = improvedCount / students.length;

    // 2. Calculate Correlation
    const correlation = calculateCorrelation(currentHours, currentPercents);

    // 3. Apply Linear Regression
    const regression = calculateRegression(currentHours, currentPercents);

    // 4. Hypothesis Test
    const rejectH0 = Math.abs(correlation) > 0.3;
    const hypothesisConclusion = rejectH0 
      ? "Reject H0 (Accept H1): Study hours affect performance." 
      : "Fail to reject H0: Insufficient evidence that study hours affect performance.";

    res.json({
      total_students: students.length,
      probability: probability,
      correlation: correlation,
      regression: {
        a: regression.intercept,
        b: regression.slope
      },
      hypothesis: {
        h0: "Study hours do not affect performance",
        h1: "Study hours affect performance",
        conclusion: hypothesisConclusion,
        is_h0_rejected: rejectH0
      },
      averages: {
        prevHours: calculateMean(prevHours),
        prevPercent: calculateMean(prevPercents),
        currentHours: calculateMean(currentHours),
        currentPercent: calculateMean(currentPercents)
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
