import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import { createWorker } from "tesseract.js";
import { exec } from "child_process";
import { promisify } from "util";
import cors from "cors";

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Multer for local storage
const uploadDir = path.join(__dirname, "uploads");
await fs.mkdir(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir });

// Temp folder for PDF pages
const tempDir = path.join(__dirname, "temp");
await fs.mkdir(tempDir, { recursive: true });

// OCR for images
const performImageOCR = async (imagePath) => {
  const worker = await createWorker(); // ✅ Node-compatible, no logger function
  try {
    await worker.load();
    await worker.loadLanguage("eng");
    await worker.initialize("eng");

    // Optional: track progress in Node
    worker.onProgress = (m) => {
      console.log("OCR Progress:", m);
    };

    const { data: { text } } = await worker.recognize(imagePath);
    console.log("Extracted Text:", text);
    return text;
  } finally {
    await worker.terminate();
  }
};

// OCR for PDFs
const performPDFOCR = async (pdfPath) => {
  const timestamp = Date.now();
  const outputPrefix = path.join(tempDir, `page_${timestamp}`);

  // Convert PDF to PNG images
  await execAsync(`pdftoppm -png -r 300 "${pdfPath}" "${outputPrefix}"`);

  // Get all generated PNGs
  const files = await fs.readdir(tempDir);
  const pageFiles = files
    .filter((f) => f.startsWith(`page_${timestamp}`) && f.endsWith(".png"))
    .sort();

  if (pageFiles.length === 0) {
    throw new Error("No pages were generated from the PDF.");
  }

  let extractedText = "";
  for (const pageFile of pageFiles) {
    const pagePath = path.join(tempDir, pageFile);
    const pageText = await performImageOCR(pagePath);
    extractedText += pageText + "\n\n";
    await fs.unlink(pagePath);
  }

  await fs.unlink(pdfPath); // delete original PDF
  return extractedText.trim();
};

// Upload route
app.post("/api/extractTextFromFile", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const localPath = req.file.path;
  const filename = req.file.originalname.toLowerCase();

  try {
    let text = "";
    if (filename.endsWith(".pdf")) {
      text = await performPDFOCR(localPath);
    } else if ([".png", ".jpg", ".jpeg"].some(ext => filename.endsWith(ext))) {
      text = await performImageOCR(localPath);
      await fs.unlink(localPath);
    } else {
      await fs.unlink(localPath);
      return res.status(400).json({ error: "Unsupported file type" });
    }

    if (!text.trim()) {
      return res.status(200).json({ text: "", message: "No text detected" });
    }

    res.json({ text });
  } catch (err) {
    console.error("OCR Error:", err);
    res.status(500).json({ error: "OCR processing failed", details: err.message });
  }
});

app.get("/", (req, res) => res.json({ message: "OCR server running!" }));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
