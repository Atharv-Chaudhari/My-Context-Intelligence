import { defineCollection, z } from "astro:content";

const notes = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string().default("General"),
    level: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
    tags: z.array(z.string()).default([]),
    learningObjectives: z.array(z.string()).default([]),
    prerequisites: z.array(z.string()).default([]),
    estimatedMinutes: z.number().int().positive().default(10),
    related: z.array(z.string()).default([]),
    experiment: z.enum(["none", "dijkstra", "inheritance", "activation", "neural-network", "vectors", "reinforcement-learning", "bfs", "sorting"]).default("none"),
    draft: z.boolean().default(false)
  })
});

const simulations = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string(),
    subtopic: z.string().default("Core concepts"),
    model: z.enum(["gradient-descent", "queueing", "network-latency", "sorting", "probability", "linear-algebra", "algorithm", "searching", "graph", "dijkstra", "pipeline", "memory", "neural", "database", "network", "dynamic-programming", "hashing", "cache", "rate-limit", "consensus", "transactions"]),
    level: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Intermediate"),
    tags: z.array(z.string()).default([]),
    learningObjectives: z.array(z.string()).default([]),
    prerequisites: z.array(z.string()).default([]),
    missions: z.array(z.string()).default([]),
    questions: z.array(z.object({ q: z.string(), options: z.array(z.string()).length(4), answer: z.number().int().min(0).max(3), why: z.string() })).default([]),
    references: z.array(z.string()).default([]),
    estimatedMinutes: z.number().int().positive().default(8),
    related: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false)
  })
});

const challenges = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(), description: z.string(), topic: z.string(), difficulty: z.enum(["Easy", "Medium", "Hard"]),
    language: z.enum(["javascript","typescript","python","java","cpp","c","go","rust","sql","bash"]).default("javascript"), tags: z.array(z.string()).default([]),
    companies: z.array(z.string()).default([]), estimatedMinutes: z.number().int().positive().default(20),
    starterCode: z.string().default("// Write your solution here\n"),
    examples: z.array(z.object({ input: z.string(), output: z.string(), explanation: z.string().optional() })).default([]),
    constraints: z.array(z.string()).default([]), hints: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]), draft: z.boolean().default(false)
  })
});
const resources = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(), description: z.string(), type: z.enum(["reference","lesson","course","cheatsheet","video","dataset","diagram","flashcards","snippet","article","worksheet","quiz","quiz"]).default("reference"),
    category: z.string().default("General"), level: z.enum(["Beginner","Intermediate","Advanced"]).default("Intermediate"), tags: z.array(z.string()).default([]),
    url: z.string().default(""), author: z.string().default(""), questions: z.array(z.object({ q: z.string(), options: z.array(z.string()).length(4), answer: z.number().int().min(0).max(3), why: z.string() })).default([]), learningObjectives: z.array(z.string()).default([]), prerequisites: z.array(z.string()).default([]), estimatedMinutes: z.number().int().positive().default(10), related: z.array(z.string()).default([]), draft: z.boolean().default(false)
  })
});
const projects = defineCollection({
  type: "content",
  schema: z.object({ title: z.string(), description: z.string(), category: z.string(), status: z.enum(["Idea", "Building", "Complete", "Archived"]).default("Idea"), tags: z.array(z.string()).default([]), draft: z.boolean().default(false) })
});
export const collections = { notes, simulations, challenges, projects, resources };
