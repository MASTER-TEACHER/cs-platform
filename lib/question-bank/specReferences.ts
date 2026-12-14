import type { BankQuestion } from "./bankUtilities";

/*
 * Specification section for a question, from its qualification and topic.
 * Mapped for OCR (J277, H446), AQA (8525, 7517) and Edexcel GCSE (1CP2), at
 * specification-section level, e.g. "J277 1.3", and Edexcel International A Level
 * (YCP01) at unit level.
 */
const OCR_GCSE: Record<string, string> = {
  "cpu architecture": "J277 1.1 Systems architecture",
  "cpu and processor architecture": "J277 1.1 Systems architecture",
  "memory and storage": "J277 1.2 Memory and storage",
  "data representation": "J277 1.2 Memory and storage",
  "binary representation and arithmetic": "J277 1.2 Memory and storage",
  "binary numbers": "J277 1.2 Memory and storage",
  "hexadecimal": "J277 1.2 Memory and storage",
  "character representation": "J277 1.2 Memory and storage",
  "image representation": "J277 1.2 Memory and storage",
  "sound representation": "J277 1.2 Memory and storage",
  "data compression": "J277 1.2 Memory and storage",
  "computer networks": "J277 1.3 Networks, connections and protocols",
  "cybersecurity": "J277 1.4 Network security",
  "systems software": "J277 1.5 Systems software",
  "ethical, legal and environmental impacts": "J277 1.6 Ethical, legal, cultural and environmental impacts",
  "legal, moral and ethical": "J277 1.6 Ethical, legal, cultural and environmental impacts",
  "algorithms": "J277 2.1 Algorithms",
  "programming": "J277 2.2 Programming fundamentals",
  "databases and sql": "J277 2.2 Programming fundamentals (SQL)",
  "defensive design": "J277 2.3 Producing robust programs",
  "software development and testing": "J277 2.3 Producing robust programs",
  "boolean logic": "J277 2.4 Boolean logic",
  "logic gates": "J277 2.4 Boolean logic",
  "programming languages and ides": "J277 2.5 Programming languages and IDEs",
  // Topic names used by later batches.
  "processor": "J277 1.1 Systems architecture",
  "binary arithmetic": "J277 1.2 Memory and storage",
  "number systems": "J277 1.2 Memory and storage",
  "compression": "J277 1.2 Memory and storage",
  "memory": "J277 1.2 Memory and storage",
  "storage": "J277 1.2 Memory and storage",
  "networks": "J277 1.3 Networks, connections and protocols",
  "network security": "J277 1.4 Network security",
  "ethical, legal and environmental": "J277 1.6 Ethical, legal, cultural and environmental impacts",
  "legal and ethical": "J277 1.6 Ethical, legal, cultural and environmental impacts",
  "computational thinking": "J277 2.1 Algorithms",
  "searching algorithms": "J277 2.1 Algorithms",
  "sorting algorithms": "J277 2.1 Algorithms",
  "programming fundamentals": "J277 2.2 Programming fundamentals",
  "testing": "J277 2.3 Producing robust programs",
};

const OCR_A_LEVEL: Record<string, string> = {
  "computer organisation": "H446 1.1 Processors, input, output and storage",
  "operating systems": "H446 1.2 Software and software development",
  "software development": "H446 1.2 Software and software development",
  "functional programming": "H446 1.2 Software and software development",
  "networking": "H446 1.3 Exchanging data",
  "databases": "H446 1.3 Exchanging data",
  "cybersecurity": "H446 1.3 Exchanging data",
  "data representation": "H446 1.4 Data types, data structures and algorithms",
  "data structures": "H446 1.4 Data types, data structures and algorithms",
  "boolean algebra": "H446 1.4 Data types, data structures and algorithms",
  "ethical, legal and environmental impacts": "H446 1.5 Legal, moral, cultural and ethical issues",
  "programming": "H446 2.2 Problem solving and programming",
  "object-oriented programming": "H446 2.2 Problem solving and programming",
  "recursion": "H446 2.2 Problem solving and programming",
  "algorithms": "H446 2.3 Algorithms",
  "computational complexity": "H446 2.3 Algorithms",
  // Topic names used by later batches.
  "processor": "H446 1.1 Processors, input, output and storage",
  "assembly language": "H446 1.1 Processors, input, output and storage",
  "networks": "H446 1.3 Exchanging data",
  "network security": "H446 1.3 Exchanging data",
  "web technologies": "H446 1.3 Exchanging data",
  "data types": "H446 1.4 Data types, data structures and algorithms",
  "legal, moral and ethical": "H446 1.5 Legal, moral, cultural and ethical issues",
  "computational thinking": "H446 2.1 Elements of computational thinking",
  "theory of computation": "H446 2.3 Algorithms",
};

const AQA_GCSE: Record<string, string> = {
  "algorithms": "AQA 8525 3.1 Fundamentals of algorithms",
  "programming": "AQA 8525 3.2 Programming",
  "defensive design": "AQA 8525 3.2 Programming (robust and secure programming)",
  "software development and testing": "AQA 8525 3.2 Programming (robust and secure programming)",
  "data representation": "AQA 8525 3.3 Fundamentals of data representation",
  "binary representation and arithmetic": "AQA 8525 3.3 Fundamentals of data representation",
  "binary numbers": "AQA 8525 3.3 Fundamentals of data representation",
  "hexadecimal": "AQA 8525 3.3 Fundamentals of data representation",
  "character representation": "AQA 8525 3.3 Fundamentals of data representation",
  "image representation": "AQA 8525 3.3 Fundamentals of data representation",
  "sound representation": "AQA 8525 3.3 Fundamentals of data representation",
  "data compression": "AQA 8525 3.3 Fundamentals of data representation",
  "cpu architecture": "AQA 8525 3.4 Computer systems",
  "cpu and processor architecture": "AQA 8525 3.4 Computer systems",
  "memory and storage": "AQA 8525 3.4 Computer systems",
  "boolean logic": "AQA 8525 3.4 Computer systems",
  "logic gates": "AQA 8525 3.4 Computer systems",
  "systems software": "AQA 8525 3.4 Computer systems",
  "programming languages and ides": "AQA 8525 3.4 Computer systems",
  "computer networks": "AQA 8525 3.5 Fundamentals of computer networks",
  "cybersecurity": "AQA 8525 3.6 Cyber security",
  "databases and sql": "AQA 8525 3.7 Relational databases and SQL",
  "ethical, legal and environmental impacts": "AQA 8525 3.8 Ethical, legal and environmental impacts",
  "legal, moral and ethical": "AQA 8525 3.8 Ethical, legal and environmental impacts",
};

const AQA_A_LEVEL: Record<string, string> = {
  "programming": "AQA 7517 4.1 Fundamentals of programming",
  "object-oriented programming": "AQA 7517 4.1 Fundamentals of programming",
  "recursion": "AQA 7517 4.1 Fundamentals of programming",
  "data structures": "AQA 7517 4.2 Fundamentals of data structures",
  "algorithms": "AQA 7517 4.3 Fundamentals of algorithms",
  "theory of computation": "AQA 7517 4.4 Theory of computation",
  "computational complexity": "AQA 7517 4.4 Theory of computation",
  "data representation": "AQA 7517 4.5 Fundamentals of data representation",
  "boolean algebra": "AQA 7517 4.6 Fundamentals of computer systems",
  "operating systems": "AQA 7517 4.6 Fundamentals of computer systems",
  "computer organisation": "AQA 7517 4.7 Computer organisation and architecture",
  "ethical, legal and environmental impacts": "AQA 7517 4.8 Consequences of uses of computing",
  "networking": "AQA 7517 4.9 Communication and networking",
  "cybersecurity": "AQA 7517 4.9 Communication and networking",
  "databases": "AQA 7517 4.10 Fundamentals of databases",
  "big data": "AQA 7517 4.11 Big Data",
  "functional programming": "AQA 7517 4.12 Fundamentals of functional programming",
  "software development": "AQA 7517 4.13 Systematic approach to problem solving",
};

const EDEXCEL_GCSE: Record<string, string> = {
  "algorithms": "Edexcel 1CP2 Topic 1 Computational thinking",
  "boolean logic": "Edexcel 1CP2 Topic 1 Computational thinking",
  "logic gates": "Edexcel 1CP2 Topic 1 Computational thinking",
  "data representation": "Edexcel 1CP2 Topic 2 Data",
  "binary representation and arithmetic": "Edexcel 1CP2 Topic 2 Data",
  "binary numbers": "Edexcel 1CP2 Topic 2 Data",
  "hexadecimal": "Edexcel 1CP2 Topic 2 Data",
  "character representation": "Edexcel 1CP2 Topic 2 Data",
  "image representation": "Edexcel 1CP2 Topic 2 Data",
  "sound representation": "Edexcel 1CP2 Topic 2 Data",
  "data compression": "Edexcel 1CP2 Topic 2 Data",
  "cpu architecture": "Edexcel 1CP2 Topic 3 Computers",
  "cpu and processor architecture": "Edexcel 1CP2 Topic 3 Computers",
  "memory and storage": "Edexcel 1CP2 Topic 3 Computers",
  "systems software": "Edexcel 1CP2 Topic 3 Computers",
  "programming languages and ides": "Edexcel 1CP2 Topic 3 Computers",
  "computer networks": "Edexcel 1CP2 Topic 4 Networks",
  "cybersecurity": "Edexcel 1CP2 Topic 4 Networks",
  "ethical, legal and environmental impacts": "Edexcel 1CP2 Topic 5 Issues and impact",
  "legal, moral and ethical": "Edexcel 1CP2 Topic 5 Issues and impact",
  "programming": "Edexcel 1CP2 Topic 6 Problem solving with programming",
  "defensive design": "Edexcel 1CP2 Topic 6 Problem solving with programming",
  "software development and testing": "Edexcel 1CP2 Topic 6 Problem solving with programming",
};

/*
 * Pearson Edexcel's current advanced qualification is the International
 * A Level in Computer Science (YCP01, first teaching September 2026), so
 * "A Level" Edexcel questions are mapped to its four units.
 */
const UNIT_1 = "Edexcel YCP01 Unit 1 Principles of Computer Science";
const UNIT_2 = "Edexcel YCP01 Unit 2 Programming and Problem Solving";
const UNIT_3 = "Edexcel YCP01 Unit 3 Principles of Computer Science (Advanced)";
const UNIT_4 = "Edexcel YCP01 Unit 4 Programming and Problem Solving (Advanced)";
const EDEXCEL_A_LEVEL: Record<string, string> = {
  "computer organisation": UNIT_1,
  "operating systems": UNIT_1,
  "data representation": UNIT_1,
  "networking": UNIT_1,
  "databases": UNIT_1,
  "programming": UNIT_2,
  "software development": UNIT_2,
  "algorithms": UNIT_2,
  "boolean algebra": UNIT_3,
  "cybersecurity": UNIT_3,
  "big data": UNIT_3,
  "ethical, legal and environmental impacts": UNIT_3,
  "object-oriented programming": UNIT_4,
  "functional programming": UNIT_4,
  "recursion": UNIT_4,
  "data structures": UNIT_4,
  "computational complexity": UNIT_4,
  "theory of computation": UNIT_4,
};

/** Every unit label for a board and qualification (used for unit lists and filters). */
export const SPEC_UNITS = {
  "OCR|GCSE": [...new Set(Object.values(OCR_GCSE))],
  "OCR|A Level": [...new Set(Object.values(OCR_A_LEVEL))],
  "AQA|GCSE": [...new Set(Object.values(AQA_GCSE))],
  "AQA|A Level": [...new Set(Object.values(AQA_A_LEVEL))],
  "EDEXCEL|GCSE": [...new Set(Object.values(EDEXCEL_GCSE))],
  "EDEXCEL|A Level": [UNIT_1, UNIT_2, UNIT_3, UNIT_4],
} as const;

/** Short code for a unit label, e.g. "AQA 7517 4.1", "Edexcel 1CP2 Topic 3", "J277 1.2". */
export function unitCodeOf(label: string): string | null {
  const m =
    /^(J277|H446) \d\.\d/.exec(label) ||
    /^AQA (8525|7517) \d\.\d{1,2}/.exec(label) ||
    /^Edexcel 1CP2 Topic \d/.exec(label) ||
    /^Edexcel YCP01 Unit \d/.exec(label);
  return m ? m[0] : null;
}

/** "AQA 7517 4.3 Fundamentals of algorithms" -> "Fundamentals of algorithms". */
export function unitTitleOf(label: string): string {
  const code = unitCodeOf(label.trim());
  return code ? label.trim().slice(code.length).trim() || label.trim() : label.trim();
}

/** Which board a free-text label (exam title, subject, class name) refers to. */
export function detectBoard(text: string): "OCR" | "AQA" | "EDEXCEL" | null {
  if (/\bAQA\b|8525|7517/i.test(text)) return "AQA";
  if (/edexcel|pearson|1CP2|YCP01/i.test(text)) return "EDEXCEL";
  if (/\bOCR\b|J277|H446/i.test(text)) return "OCR";
  return null;
}

/** Does a question's unit label belong to the unit code (exact, so 4.1 never matches 4.10)? */
export function inUnit(label: string, code: string): boolean {
  return label === code || label.startsWith(`${code} `);
}

export function specReference(item: Pick<BankQuestion, "qualification" | "examBoard"> & { question: { topic: string } }): string {
  const board = item.examBoard.trim().toUpperCase();
  const topic = item.question.topic.trim().toLowerCase();
  const gcse = /^gcse$/i.test(item.qualification.trim());
  const aLevel = /^a\s*level$/i.test(item.qualification.trim());
  if (board === "OCR") return (gcse ? OCR_GCSE[topic] : aLevel ? OCR_A_LEVEL[topic] : "") ?? "";
  if (board === "AQA") return (gcse ? AQA_GCSE[topic] : aLevel ? AQA_A_LEVEL[topic] : "") ?? "";
  if (board === "EDEXCEL") return (gcse ? EDEXCEL_GCSE[topic] : aLevel ? EDEXCEL_A_LEVEL[topic] : "") ?? "";
  return "";
}
