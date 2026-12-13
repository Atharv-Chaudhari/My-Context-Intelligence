import { defineCollection, z } from "astro:content";
const notes = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string().default("General"),
    level: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false)
  })
});
export const collections = { notes };