// Recruiters compare pages. This checks that each case study agrees with its About / résumé
// entry, and prints a warning for anything that doesn't:
//   - the job title on the About page should appear in the case study's role;
//   - a percentage claimed in one place should appear in the other (and a headline's
//     percentage should appear in the case study's own body);
//   - a timeline should say how long the project took (weeks, months, a semester…).
//
//   npm run check            warnings only (also runs before every build)
//   npm run check -- --strict exits with an error if anything is off
import { about, caseStudies } from "../src/data/siteContent.js";

const strict = process.argv.includes("--strict");
const warnings = [];
const warn = (slug, message) => warnings.push(`  ${slug}: ${message}`);

// Every string inside a value, flattened (case-study sections nest arrays and objects).
const strings = (value) =>
  typeof value === "string" ? [value]
  : Array.isArray(value) ? value.flatMap(strings)
  : value && typeof value === "object" ? Object.values(value).flatMap(strings)
  : [];
const percents = (text) => new Set((text.match(/\d+(?:\.\d+)?%/g) || []).map((p) => p.replace(/^0+(?=\d)/, "")));
const norm = (text) => text.toLowerCase().replace(/\*\*/g, "");

for (const project of caseStudies) {
  const { slug } = project;
  const body = strings({ ...project, headline: "" }).join(" \n ");
  const job = about.experience.find((entry) => entry.caseStudy === slug);

  // Timeline: a length, not only a label like "HCI Capstone".
  if (!/\b(\d+|one|two|three|four|five|six)\s*(-|\s)?(week|month|day|semester|quarter|year)s?\b|\bsemester\b/i.test(project.timeline || "")) {
    warn(slug, `timeline "${project.timeline}" doesn't say how long the project took`);
  }

  // Headline numbers should be backed up somewhere in the case study itself.
  for (const p of percents(project.headline || "")) {
    if (!percents(body).has(p)) warn(slug, `headline claims ${p}, but the case study's results never show ${p}`);
  }

  if (!job) continue;

  // Same job, same title.
  if (!norm(project.role || "").includes(norm(job.role))) {
    warn(slug, `About calls the role "${job.role}", the case study says "${project.role}"`);
  }

  // Same claim, same number, in both directions.
  const jobText = [job.role, job.context, ...job.points].join(" ");
  const jobPercents = percents(jobText);
  const casePercents = percents(`${project.headline} ${body}`);
  for (const p of jobPercents) if (!casePercents.has(p)) warn(slug, `About claims ${p}, which the case study never shows`);
  for (const p of percents(project.headline || "")) if (!jobPercents.has(p)) warn(slug, `headline claims ${p}, which the About entry never mentions`);
}

if (warnings.length) {
  console.warn(`\nConsistency check: ${warnings.length} thing${warnings.length > 1 ? "s" : ""} a recruiter might notice\n${warnings.join("\n")}\n`);
  if (strict) process.exit(1);
} else {
  console.log("Consistency check: case studies and About agree.");
}
