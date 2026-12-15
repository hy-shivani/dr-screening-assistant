
import express from "express";
import cors from "cors";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHmac,
} from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const app = express();
const PORT = Number(process.env.PORT || 4000);
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";
const AUTH_SECRET = process.env.AUTH_SECRET || "local-demo-secret-change-this";
const DATA_DIR =
  process.env.DATA_DIR ||
  (process.platform === "win32"
    ? path.join(process.cwd(), "data")
    : "/app/data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SCREENINGS_FILE = path.join(DATA_DIR, "screenings.json");

app.use(cors());
app.use(express.json({ limit: "25mb" }));

async function readJsonFile(filePath, fallback = []) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
}

async function writeJsonFile(filePath, data) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(filePath, JSON.stringify(data, null, 2));
}

async function readUsers() {
  return readJsonFile(USERS_FILE, []);
}

async function saveUsers(users) {
  return writeJsonFile(USERS_FILE, users);
}

async function readScreenings() {
  return readJsonFile(SCREENINGS_FILE, []);
}

async function saveScreenings(screenings) {
  return writeJsonFile(SCREENINGS_FILE, screenings);
}

function createToken(user) {
  const payload = Buffer.from(JSON.stringify({
    id: user.id,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  })).toString("base64url");

  const signature = createHmac("sha256", AUTH_SECRET)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

function verifyToken(token) {
  try {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;

    const expected = createHmac("sha256", AUTH_SECRET)
      .update(payload)
      .digest();

    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length ||
      !timingSafeEqual(actual, expected)) return null;

    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (data.exp < Date.now()) return null;

    return data.id;
  } catch {
    return null;
  }
}

function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    clinic: user.clinic || "Retinova Screening Clinic",
    role: user.role || "Clinical Screening Specialist",
  };
}

const DR_CLASSES = [
  { index: 0, key: "no_dr", name: "No DR" },
  { index: 1, key: "mild_npdr", name: "Mild NPDR" },
  { index: 2, key: "moderate_npdr", name: "Moderate NPDR" },
  { index: 3, key: "severe_npdr", name: "Severe NPDR" },
  { index: 4, key: "pdr", name: "Proliferative DR (PDR)" },
];

function normalizeClassificationName(predictedClass, predictedLabel) {
  if (typeof predictedClass === "number" && DR_CLASSES[predictedClass]) {
    return DR_CLASSES[predictedClass].name;
  }
  const label = String(predictedLabel || "").toLowerCase();
  if (label.includes("no dr")) return "No DR";
  if (label.includes("mild")) return "Mild NPDR";
  if (label.includes("moderate")) return "Moderate NPDR";
  if (label.includes("severe")) return "Severe NPDR";
  if (label.includes("proliferative")) return "Proliferative DR (PDR)";
  return predictedLabel || "Unavailable";
}

async function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  const userId = token && verifyToken(token);

  if (!userId) {
    return res.status(401).json({ message: "Session expired. Please sign in again." });
  }

  try {
    const users = await readUsers();
    const user = users.find((item) => item.id === userId);

    if (!user) {
      return res.status(401).json({ message: "User not found. Please sign in again." });
    }

    req.user = user;
    next();
  } catch {
    res.status(500).json({ message: "Could not verify your session." });
  }
}

// Authentication: create account
app.post("/api/auth/signup", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || !email || password.length < 8 || password.length > 128) {
      return res.status(400).json({
        message: "Enter your name, a valid email, and a password of at least 8 characters.",
      });
    }

    const users = await readUsers();

    if (users.some((user) => user.email === email)) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const credentials = hashPassword(password);
    const user = {
      id: randomBytes(16).toString("hex"),
      name,
      email,
      ...credentials,
    };

    users.push(user);
    await saveUsers(users);

    res.status(201).json({
      token: createToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Could not create your account." });
  }
});

// Authentication: sign in
app.post("/api/auth/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const users = await readUsers();
    const user = users.find((item) => item.email === email);

    if (!user || password.length > 128) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const suppliedHash = scryptSync(password, user.salt, 64);
    const storedHash = Buffer.from(user.hash, "hex");

    if (storedHash.length !== suppliedHash.length ||
      !timingSafeEqual(suppliedHash, storedHash)) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    res.json({
      token: createToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Could not sign in." });
  }
});

// Authentication: restore session
app.get("/api/auth/me", authenticate, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

// Profile update for settings
app.put("/api/auth/profile", authenticate, async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const clinic = String(req.body.clinic || "").trim();
    const role = String(req.body.role || "").trim();

    if (!name || name.length > 80) {
      return res.status(400).json({ message: "Enter a valid display name (1-80 characters)." });
    }

    const users = await readUsers();
    const idx = users.findIndex((item) => item.id === req.user.id);
    if (idx === -1) {
      return res.status(404).json({ message: "User account not found." });
    }

    users[idx] = {
      ...users[idx],
      name,
      clinic: clinic || users[idx].clinic || "Retinova Screening Clinic",
      role: role || users[idx].role || "Clinical Screening Specialist",
    };

    await saveUsers(users);
    res.json({ user: publicUser(users[idx]) });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ message: "Could not update profile settings." });
  }
});

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "backend" });
});

// ML Service health proxy for live telemetry
app.get("/api/ml-health", async (_req, res) => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/health`, { timeout: 5000 });
    res.json({ online: true, ...response.data });
  } catch (error) {
    res.json({
      online: false,
      classifierLoaded: false,
      resnet50Loaded: false,
      segmentationModelLoaded: false,
      error: error.message,
    });
  }
});

// Retinal image screening
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/bmp"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Unsupported file type. Upload JPG, PNG, WEBP or BMP."));
  },
});

app.post("/api/screen", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Upload an image in the 'image' field." });
  }

  try {
    const form = new FormData();
    form.append("image", req.file.buffer, {
      filename: req.file.originalname || "fundus-image.jpg",
      contentType: req.file.mimetype,
    });

    const response = await axios.post(`${ML_SERVICE_URL}/predict`, form, {
      headers: form.getHeaders(),
      timeout: 120000,
      maxBodyLength: Infinity,
    });

    res.json(response.data);
  } catch (error) {
    console.error("Screening error:", error.message);
    res.status(error.response?.status || 502).json({
      error: error.response?.data?.detail || "Could not get a result from the ML service.",
      hint: "Check that the Python ML service is running and reachable.",
    });
  }
});

app.post("/api/screen/resnet50", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Upload an image in the 'image' field." });
  }

  try {
    const form = new FormData();
    form.append("image", req.file.buffer, {
      filename: req.file.originalname || "fundus-image.jpg",
      contentType: req.file.mimetype,
    });

    const response = await axios.post(`${ML_SERVICE_URL}/predict-resnet50`, form, {
      headers: form.getHeaders(),
      timeout: 120000,
      maxBodyLength: Infinity,
    });

    res.json(response.data);
  } catch (error) {
    console.error("ResNet50 screening error:", error.message);
    res.status(error.response?.status || 502).json({
      error: error.response?.data?.detail || "Could not get a result from the ResNet50 ML service.",
      hint: "Check that the Python ML service is running and ResNet50 weights are loaded.",
    });
  }
});

app.post("/api/segment", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Upload an image in the 'image' field." });
  }

  try {
    const form = new FormData();
    form.append("image", req.file.buffer, {
      filename: req.file.originalname || "fundus-image.jpg",
      contentType: req.file.mimetype,
    });

    const response = await axios.post(`${ML_SERVICE_URL}/segment`, form, {
      headers: form.getHeaders(),
      timeout: 120000,
      maxBodyLength: Infinity,
    });

    res.json(response.data);
  } catch (error) {
    console.error("Segmentation error:", error.message);
    res.status(error.response?.status || 502).json({
      error: error.response?.data?.detail || "Could not complete U-Net segmentation.",
    });
  }
});

// Screening history, analytics, and patient records derived from persisted screenings
app.get("/api/screenings", authenticate, async (req, res) => {
  try {
    const allScreenings = await readScreenings();
    const userScreenings = allScreenings
      .filter((item) => item.userId === req.user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const totalScreenings = userScreenings.length;
    const normalResults = userScreenings.filter(
      (item) => item.mode === "model" && item.predictedClass === 0
    ).length;
    const drDetected = userScreenings.filter(
      (item) => item.mode === "model" && typeof item.predictedClass === "number" && item.predictedClass > 0
    ).length;
    const demoScreenings = userScreenings.filter((item) => item.mode !== "model").length;

    const distributionMap = new Map(DR_CLASSES.map((c) => [c.index, 0]));
    for (const item of userScreenings) {
      if (item.mode === "model" && typeof item.predictedClass === "number" && distributionMap.has(item.predictedClass)) {
        distributionMap.set(item.predictedClass, distributionMap.get(item.predictedClass) + 1);
      }
    }

    const classificationDistribution = DR_CLASSES.map((c) => ({
      index: c.index,
      key: c.key,
      name: c.name,
      count: distributionMap.get(c.index) || 0,
    }));

    const trendMap = new Map();
    for (const item of [...userScreenings].reverse()) {
      const dateKey = String(item.createdAt || "").slice(0, 10);
      if (!dateKey) continue;
      if (!trendMap.has(dateKey)) {
        const dt = new Date(item.createdAt);
        const label = Number.isNaN(dt.getTime())
          ? dateKey
          : dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        trendMap.set(dateKey, { date: dateKey, label, total: 0, normal: 0, drDetected: 0 });
      }
      const bucket = trendMap.get(dateKey);
      bucket.total += 1;
      if (item.mode === "model" && item.predictedClass === 0) bucket.normal += 1;
      if (item.mode === "model" && typeof item.predictedClass === "number" && item.predictedClass > 0) bucket.drDetected += 1;
    }

    const patientMap = new Map();
    for (const item of userScreenings) {
      const pid = item.patientId || "UNASSIGNED";
      if (!patientMap.has(pid)) {
        patientMap.set(pid, {
          patientId: pid,
          patientName: item.patientName || "Unnamed Patient",
          patientAge: item.patientAge || "",
          patientGender: item.patientGender || "",
          totalScreenings: 0,
          lastScreenedAt: item.createdAt,
          latestClassification: item.classificationName || normalizeClassificationName(item.predictedClass, item.predictedLabel),
          latestClass: item.predictedClass ?? null,
          latestMode: item.mode || "demo",
          latestScreeningId: item.id,
        });
      }
      const p = patientMap.get(pid);
      p.totalScreenings += 1;
    }

    res.json({
      screenings: userScreenings,
      stats: {
        totalScreenings,
        normalResults,
        drDetected,
        demoScreenings,
      },
      classificationDistribution,
      screeningTrends: Array.from(trendMap.values()),
      patients: Array.from(patientMap.values()),
    });
  } catch (error) {
    console.error("Read screenings error:", error);
    res.status(500).json({ message: "Could not load screening history." });
  }
});

app.post("/api/screenings", authenticate, async (req, res) => {
  try {
    const body = req.body || {};
    const id = randomBytes(10).toString("hex");
    const createdAt = new Date().toISOString();
    const predictedClass =
      typeof body.predictedClass === "number" ? body.predictedClass : null;
    const predictedLabel = body.predictedLabel || "Unavailable";
    const classificationName = normalizeClassificationName(
      predictedClass,
      predictedLabel
    );

    const record = {
      id,
      userId: req.user.id,
      createdAt,
      patientId: String(body.patientId || `PT-${id.slice(0, 6).toUpperCase()}`).trim(),
      patientName: String(body.patientName || "Anonymous Patient").trim(),
      patientAge: body.patientAge ? String(body.patientAge).trim() : "",
      patientGender: body.patientGender ? String(body.patientGender).trim() : "",
      eyeSide: String(body.eyeSide || "Right Eye (OD)").trim(),
      clinicalNotes: String(body.clinicalNotes || "").trim(),
      model: String(body.model || "DenseNet121"),
      mode: String(body.mode || "demo"),
      predictedClass,
      predictedLabel,
      classificationName,
      confidence: typeof body.confidence === "number" ? body.confidence : null,
      probabilities: Array.isArray(body.probabilities) ? body.probabilities : [],
      imageQuality: body.imageQuality || null,
      heatmapAvailable: Boolean(body.heatmapAvailable),
      heatmapDataUrl: typeof body.heatmapDataUrl === "string" ? body.heatmapDataUrl : "",
      originalImageDataUrl: typeof body.originalImageDataUrl === "string" ? body.originalImageDataUrl : "",
      segmentation: body.segmentation || null,
      segmentationError: body.segmentationError || "",
      disclaimer:
        body.disclaimer ||
        "AI-assisted screening supports, but does not replace, professional clinical assessment.",
      fileName: String(body.fileName || "retinal-fundus.jpg"),
    };

    const screenings = await readScreenings();
    screenings.push(record);
    await saveScreenings(screenings);

    res.status(201).json({ screening: record });
  } catch (error) {
    console.error("Save screening error:", error);
    res.status(500).json({ message: "Could not save screening record." });
  }
});

app.get("/api/screenings/:id", authenticate, async (req, res) => {
  try {
    const screenings = await readScreenings();
    const screening = screenings.find(
      (item) => item.id === req.params.id && item.userId === req.user.id
    );
    if (!screening) {
      return res.status(404).json({ message: "Screening record not found." });
    }
    res.json({ screening });
  } catch (error) {
    console.error("Get screening error:", error);
    res.status(500).json({ message: "Could not load screening record." });
  }
});

app.delete("/api/screenings/:id", authenticate, async (req, res) => {
  try {
    const screenings = await readScreenings();
    const index = screenings.findIndex(
      (item) => item.id === req.params.id && item.userId === req.user.id
    );
    if (index === -1) {
      return res.status(404).json({ message: "Screening record not found." });
    }
    screenings.splice(index, 1);
    await saveScreenings(screenings);
    res.json({ deleted: true });
  } catch (error) {
    console.error("Delete screening error:", error);
    res.status(500).json({ message: "Could not delete screening record." });
  }
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "Maximum image size is 10 MB." });
  }
  res.status(400).json({ error: err.message || "Bad request." });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend listening on port ${PORT}`);
});
