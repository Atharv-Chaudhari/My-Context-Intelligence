#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const [kind, rawName] = process.argv.slice(2);
const resourceTypes = {
  resource: ['templates/resources/RESOURCE-TEMPLATE.mdx', 'reference'],
  lesson: ['templates/lessons/LESSON-TEMPLATE.mdx', 'lesson'],
  course: ['templates/courses/COURSE-TEMPLATE.mdx', 'course'],
  cheatsheet: ['templates/cheatsheets/CHEATSHEET-TEMPLATE.mdx', 'cheatsheet'],
  video: ['templates/videos/VIDEO-TEMPLATE.mdx', 'video'],
  dataset: ['templates/datasets/DATASET-TEMPLATE.mdx', 'dataset'],
  diagram: ['templates/diagrams/DIAGRAM-TEMPLATE.mdx', 'diagram'],
  flashcards: ['templates/flashcards/FLASHCARDS-TEMPLATE.mdx', 'flashcards'],
  snippet: ['templates/snippets/SNIPPET-TEMPLATE.mdx', 'snippet'],
  worksheet: ['templates/worksheets/WORKSHEET-TEMPLATE.mdx', 'worksheet'],
  quiz: ['templates/quizzes/QUIZ-TEMPLATE.mdx', 'quiz'],
};
const directTypes = {
  note: ['templates/notes/NOTE-TEMPLATE.mdx', 'src/content/notes', 'mdx'],
  simulation: ['templates/simulations/SIMULATION-TEMPLATE.mdx', 'src/content/simulations', 'mdx'],
  challenge: ['templates/challenges/CHALLENGE-TEMPLATE.mdx', 'src/content/challenges', 'mdx'],
  project: ['templates/projects/PROJECT-TEMPLATE.mdx', 'src/content/projects', 'mdx'],
};
const usage = 'Usage: node scripts/new-content.mjs <note|simulation|challenge|project|resource|lesson|course|cheatsheet|video|dataset|diagram|flashcards|snippet|worksheet|quiz|component> <slug>';
if (!kind || !rawName || kind === '--help') { console.log(usage); process.exit(kind === '--help' ? 0 : 1); }
const slug = rawName.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
if (!slug) { console.error('Provide a slug containing at least one letter or number.'); process.exit(1); }
let template, destination, extension = 'mdx', replacements = {};
if (directTypes[kind]) [template, destination, extension] = directTypes[kind];
else if (resourceTypes[kind]) {
  [template] = resourceTypes[kind]; destination = 'src/content/resources';
  replacements = { 'type: "reference"': `type: "${resourceTypes[kind][1]}"` };
} else if (kind === 'component') {
  template = 'templates/components/COMPONENT-TEMPLATE.tsx'; destination = 'src/components/experiments'; extension = 'tsx';
} else { console.error(usage); process.exit(1); }
const output = join(destination, `${slug}.${extension}`);
if (existsSync(output)) { console.error(`Already exists: ${output}`); process.exit(1); }
await mkdir(destination, { recursive: true });
let content = await readFile(template, 'utf8');
const title = slug.replaceAll('-', ' ');
content = content.replaceAll('Concept name', title).replaceAll('Concept title', title).replaceAll('Interactive model title', title).replaceAll('Problem title', title).replaceAll('Project title', title).replaceAll('Reference title', title).replaceAll('Lesson title', title).replaceAll('Course title', title).replaceAll('Cheatsheet title', title).replaceAll('Video lesson title', title).replaceAll('Dataset title', title).replaceAll('Diagram title', title).replaceAll('Flashcard set title', title).replaceAll('Code snippet title', title).replaceAll('Knowledge check title', title).replaceAll('Investigation worksheet title', title);
for (const [from, to] of Object.entries(replacements)) content = content.replace(from, to);
await writeFile(output, content);
console.log(`Created ${output}`);
console.log('Set draft: false when the content is ready to publish, then run npm run check.');
