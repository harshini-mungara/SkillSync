require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const { OpenAI } = require("openai");

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize OpenAI client
const apiKey = process.env.OPENAI_API_KEY;
const isApiKeyConfigured = apiKey && apiKey !== "your_openai_api_key_here";
const openai = isApiKeyConfigured ? new OpenAI({ apiKey }) : null;

// Expanded student-level role skills mapping
const roleSkills = {
  "Frontend Developer": ["react", "javascript", "html", "css", "git"],
  "Backend Developer": ["node", "express", "sql", "api", "docker"],
  "Data Analyst": ["python", "sql", "excel", "statistics", "pandas"],
  "Full Stack Developer": ["react", "node", "express", "javascript", "sql", "git"],
  "UI/UX Designer": ["figma", "sketch", "wireframing", "prototyping", "user research", "ui design"],
  "Android Developer": ["kotlin", "java", "android studio", "xml", "git", "api"],
  "Machine Learning Engineer": ["python", "tensorflow", "pytorch", "scikit-learn", "numpy", "pandas", "git"],
  "Data Scientist": ["python", "r", "sql", "machine learning", "statistics", "pandas", "numpy"],
  "Cybersecurity Analyst": ["networking", "linux", "wireshark", "security", "firewalls", "python"],
  "Cloud Engineer": ["aws", "azure", "docker", "kubernetes", "linux", "git"],
  "Software Engineer": ["java", "python", "data structures", "algorithms", "git", "sql"],
  "QA/Test Engineer": ["selenium", "cypress", "testing", "javascript", "java", "git"],
  "DevOps Engineer": ["docker", "kubernetes", "jenkins", "aws", "git", "linux", "ci/cd"],
  "Java Developer": ["java", "spring boot", "maven", "sql", "git", "hibernate"],
  "Python Developer": ["python", "django", "flask", "sql", "git", "numpy"]
};

app.use(cors());
app.use(express.json());

// Setup uploads folder
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer storage configuration (saves to uploads/ folder)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage });

app.get("/", (req, res) => {
  res.send("SkillSync Backend is running");
});

// Single endpoint for resume upload and analysis
app.post("/upload", upload.single("resume"), async (req, res) => {
  const role = req.body.role;
  const file = req.file;

  // Logging uploaded file and role selection
  console.log("\n--- Analysis Request ---");
  console.log("Selected Role:", role);
  if (file) {
    console.log("Uploaded file:", file.filename);
  }

  // 1. Error Handling: Missing role selection
  if (!role || !roleSkills[role]) {
    if (file && fs.existsSync(file.path)) fs.unlinkSync(file.path);
    return res.status(400).json({ error: "Missing or invalid role selection" });
  }

  // 2. Error Handling: Empty uploads (no file)
  if (!file) {
    return res.status(400).json({ error: "No file uploaded. Please select a resume PDF file." });
  }

  // 3. Error Handling: Invalid file format (non-PDF)
  if (file.mimetype !== "application/pdf" && !file.originalname.toLowerCase().endsWith(".pdf")) {
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    return res.status(400).json({ error: "Invalid file format. Only PDF files are supported." });
  }

  try {
    // Read PDF file into a buffer
    const dataBuffer = fs.readFileSync(file.path);
    
    // Parse text from PDF
    let pdfData;
    try {
      pdfData = await pdfParse(dataBuffer);
    } catch (pdfError) {
      console.error("PDF Parsing error:", pdfError.message);
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      return res.status(400).json({ error: "Failed to extract text from PDF. Ensure the file is not corrupted." });
    }

    const resumeText = pdfData.text || "";

    // Log extracted text preview
    console.log("Extracted text preview:");
    console.log(resumeText.substring(0, 200).replace(/\s+/g, " ") + "...");

    let detectedSkills = [];
    let usedFallback = false;

    // 4. OpenAI skill extraction
    if (isApiKeyConfigured && openai) {
      try {
        const response = await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: "You are an expert technical recruiter."
            },
            {
              role: "user",
              content: `Extract all technical skills from the following resume text. Return ONLY a JSON array of lowercase skill names. Do not include duplicate skills, markdown formatting, or explanations.\n\nResume:\n${resumeText}`
            }
          ],
          temperature: 0.1
        });

        const content = response.choices[0].message.content.trim();
        console.log("OpenAI raw response:", content);

        try {
          detectedSkills = JSON.parse(content);
        } catch (parseError) {
          // Attempt to extract JSON array using regex if the response has extra text
          const match = content.match(/\[.*?\]/s);
          if (match) {
            detectedSkills = JSON.parse(match[0]);
          } else {
            throw new Error("Unable to parse OpenAI output as JSON");
          }
        }
      } catch (openaiError) {
        console.error("OpenAI API Error:", openaiError.message);
        usedFallback = true;
      }
    } else {
      console.log("OpenAI API key not configured or using placeholder. Running fallback local scanner.");
      usedFallback = true;
    }

    // 5. Fallback Keyword Scanner (scans for predefined skills if OpenAI fails/is unconfigured)
    if (usedFallback) {
      const allKnownSkills = Array.from(new Set(Object.values(roleSkills).flat()));
      const textLower = resumeText.toLowerCase();

      allKnownSkills.forEach(skill => {
        const regex = new RegExp(`\\b${skill}\\b`, "i");
        if (regex.test(textLower)) {
          detectedSkills.push(skill);
        }
      });
    }

    // Normalize all detected skills to lowercase, trim, and remove duplicates
    detectedSkills = Array.from(new Set(
      detectedSkills.map(s => String(s).toLowerCase().trim())
    ));

    // Log detected skills
    console.log("AI Detected Skills:", detectedSkills);

    // 6. Skill Gap Analysis (compare with selected role)
    const requiredSkills = roleSkills[role];
    const missingSkills = requiredSkills.filter(skill => !detectedSkills.includes(skill.toLowerCase()));

    // Log missing skills
    console.log("Missing Skills:", missingSkills);

    // 7. Learning Roadmap Generation
    const learningRoadmap = [];
    if (missingSkills.length === 0) {
      learningRoadmap.push("You already have all the core skills required for this role! Focus on building projects or preparing for interviews.");
    } else {
      missingSkills.forEach(skill => {
        const formattedSkill = skill.charAt(0).toUpperCase() + skill.slice(1);
        learningRoadmap.push(`Learn the basics of ${formattedSkill} (online documentation/tutorials).`);
        learningRoadmap.push(`Build a simple project implementing ${formattedSkill}.`);
      });
    }

    // 8. Calculate Simple Match Score
    const totalRequired = requiredSkills.length;
    const matchedCount = requiredSkills.filter(skill => detectedSkills.includes(skill.toLowerCase())).length;
    const matchPercentage = totalRequired > 0 ? Math.round((matchedCount / totalRequired) * 100) : 100;

    // Get short readable preview of resume text
    const resumePreview = resumeText.trim().substring(0, 300) + (resumeText.trim().length > 300 ? "..." : "");

    // Delete uploaded file to keep server storage clean
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    // Return final JSON payload to frontend
    res.json({
      message: "Resume processed successfully",
      detectedSkills: detectedSkills,
      missingSkills: missingSkills,
      learningRoadmap: learningRoadmap,
      role: role,
      matchPercentage: matchPercentage,
      resumePreview: resumePreview
    });

  } catch (error) {
    console.error("Server processing error:", error);
    if (file && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    res.status(500).json({ error: "Internal server error reading resume" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
