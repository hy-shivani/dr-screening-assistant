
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
const DATA_DIR = process.env.DATA_DIR || "/app/data";
const USERS_FILE = path.join(DATA_DIR, "users.json");

app.use(cors());
app.use(express.json());

async function readUsers() {
  try {
    return JSON.parse(await readFile(USERS_FILE, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function saveUsers(users) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(USERS_FILE, JSON.stringify(users, null, 2));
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
  return { id: user.id, name: user.name, email: user.email };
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

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "backend" });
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

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "Maximum image size is 10 MB." });
  }
  res.status(400).json({ error: err.message || "Bad request." });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend listening on port ${PORT}`);
});
