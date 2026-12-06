/**
 * EDUAI — Minimal Core AI Directory (data.js)
 * Focused exclusively on the 6 interactive live-AI tools.
 */

const STUDENT_NAME = "Aarav Sharma";
const STUDENT_CLASS = "Class 10";

const MODULE_DIRECTORY = [
  { id: 1, section: "A", name: "Central AI Assistant", icon: "", badge: "AI Hub", desc: "All-in-one AI assistant and intent router directing any prompt to the right AI workspace", demoKey: "central" },
  { id: 2, section: "A", name: "AI Personal Tutor", icon: "", badge: "Tutor", desc: "Interactive multi-mode AI tutor supporting Concept, Beginner, Exam, Practice & Hint modes", demoKey: "tutor" },
  { id: 3, section: "A", name: "Doubt Solver", icon: "", badge: "Step-by-Step", desc: "Voice orb + PromptBar AI solver for numericals, equations, concepts & photo doubts", demoKey: "doubt" },
  { id: 4, section: "B", name: "Voice AI Tutor", icon: "", badge: "Voice", desc: "Hands-free spoken AI tutor with speech recognition and real-time voice synthesis", demoKey: "voice" },
  { id: 5, section: "B", name: "Image Question Solver", icon: "", badge: "Vision AI", desc: "Upload a question photo or diagram for live AI Vision OCR solving", demoKey: "image" },
  { id: 6, section: "B", name: "PDF Intelligence", icon: "", badge: "Documents", desc: "Upload textbook PDFs or notes for grounded AI Q&A with exact citations", demoKey: "pdf" }
];

if (typeof window !== "undefined") {
  window.STUDENT_NAME = STUDENT_NAME;
  window.STUDENT_CLASS = STUDENT_CLASS;
  window.MODULE_DIRECTORY = MODULE_DIRECTORY;
}
