const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Database
const db = new Database(path.join(__dirname, "careertrack.db"));

db.pragma("journal_mode = WAL");

// Create jobs table
db.exec(`
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT DEFAULT 'Applied',
    deadline TEXT
  )
`);

// Add deadline column to an existing database if needed
const jobColumns = db.prepare("PRAGMA table_info(jobs)").all();

if (!jobColumns.some((column) => column.name === "deadline")) {
  db.exec("ALTER TABLE jobs ADD COLUMN deadline TEXT");
}

// Create interviews table
db.exec(`
  CREATE TABLE IF NOT EXISTS interviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL
  )
`);

// Test route
app.get("/", (req, res) => {
  res.send("CareerTrack backend is running!");
});

// Status route
app.get("/api/status", (req, res) => {
  res.json({ message: "CareerTrack API is working!" });
});

// Get all jobs
app.get("/api/jobs", (req, res) => {
  const jobs = db.prepare("SELECT * FROM jobs ORDER BY id DESC").all();
  res.json(jobs);
});

// Add a job
app.post("/api/jobs", (req, res) => {
  const { company, role, status, deadline } = req.body;

  if (!company || !role) {
    return res.status(400).json({ error: "Company and role are required." });
  }

  const result = db.prepare(`
    INSERT INTO jobs (company, role, status, deadline)
    VALUES (?, ?, ?, ?)
  `).run(company, role, status || "Applied", deadline || null);

  res.status(201).json({
    id: result.lastInsertRowid,
    company,
    role,
    status: status || "Applied",
    deadline: deadline || null
  });
});

// Update job status and deadline
app.put("/api/jobs/:id", (req, res) => {
  const { status, deadline } = req.body;
  const id = Number(req.params.id);

  const existing = db.prepare("SELECT * FROM jobs WHERE id = ?").get(id);

  if (!existing) {
    return res.status(404).json({ error: "Job not found." });
  }

  const updatedStatus = status ?? existing.status;
  const updatedDeadline = deadline ?? existing.deadline;

  db.prepare(`
    UPDATE jobs
    SET status = ?, deadline = ?
    WHERE id = ?
  `).run(updatedStatus, updatedDeadline, id);

  res.json({ message: "Job updated successfully!" });
});

// Delete a job
app.delete("/api/jobs/:id", (req, res) => {
  const result = db.prepare("DELETE FROM jobs WHERE id = ?").run(
    Number(req.params.id)
  );

  if (result.changes === 0) {
    return res.status(404).json({ error: "Job not found." });
  }

  res.json({ message: "Job deleted successfully!" });
});

// Add an interview
app.post("/api/interviews", (req, res) => {
  const { company, date, time } = req.body;

  if (!company || !date || !time) {
    return res.status(400).json({
      error: "Company, date and time are required."
    });
  }

  const result = db.prepare(`
    INSERT INTO interviews (company, date, time)
    VALUES (?, ?, ?)
  `).run(company, date, time);

  res.status(201).json({
    id: result.lastInsertRowid,
    company,
    date,
    time
  });
});

// Get interviews
app.get("/api/interviews", (req, res) => {
  const interviews = db.prepare(
    "SELECT * FROM interviews ORDER BY date ASC, time ASC"
  ).all();

  res.json(interviews);
});

// Delete an interview
app.delete("/api/interviews/:id", (req, res) => {
  const result = db.prepare(
    "DELETE FROM interviews WHERE id = ?"
  ).run(Number(req.params.id));

  if (result.changes === 0) {
    return res.status(404).json({ error: "Interview not found." });
  }

  res.json({ message: "Interview deleted successfully!" });
});

// Start server
app.listen(PORT, () => {
  console.log(`CareerTrack backend running on port ${PORT}`);
});