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

export const collections = { notes };
