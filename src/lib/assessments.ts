/**
 * Third-party tools a company can use for an extra technical round, shown in the
 * Scootover Marketplace. Choosing one records it on the interview; connecting the
 * company's account with the tool is not built yet.
 */

export const TOOL_CATEGORIES = ["Coding tests", "Live coding", "Skills & aptitude", "Work samples"] as const;
export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export interface AssessmentTool {
  id: string;
  name: string;
  category: ToolCategory;
  /** One line on what it does. */
  blurb: string;
  /** Job fields it suits best (see FIELDS in job-posts). */
  fields: string[];
  website: string;
  /** Tile colour behind the initials. */
  tint: string;
}

const DEV = ["Software Development"];
const ALL = ["Software Development", "Design", "Sales", "Marketing", "Finance", "Operations"];
const BUSINESS = ["Design", "Sales", "Marketing", "Finance", "Operations"];

export const TOOLS: AssessmentTool[] = [
  {
    id: "hackerrank",
    name: "HackerRank",
    category: "Coding tests",
    blurb: "Timed coding challenges in dozens of languages, scored automatically, with plagiarism checks.",
    fields: DEV,
    website: "https://www.hackerrank.com",
    tint: "#1ba94c",
  },
  {
    id: "codility",
    name: "Codility",
    category: "Coding tests",
    blurb: "Coding tests and live technical interviews with automatic scoring.",
    fields: DEV,
    website: "https://www.codility.com",
    tint: "#3c3c8c",
  },
  {
    id: "coderpad",
    name: "CoderPad",
    category: "Live coding",
    blurb: "A shared code editor for live pair-programming interviews.",
    fields: DEV,
    website: "https://coderpad.io",
    tint: "#2f6fed",
  },
  {
    id: "testgorilla",
    name: "TestGorilla",
    category: "Skills & aptitude",
    blurb: "Combine skills, cognitive and personality tests from a large library into one assessment.",
    fields: ALL,
    website: "https://www.testgorilla.com",
    tint: "#46a997",
  },
  {
    id: "codesignal",
    name: "CodeSignal",
    category: "Coding tests",
    blurb: "Standardised coding assessments plus an interview environment for live sessions.",
    fields: DEV,
    website: "https://codesignal.com",
    tint: "#1062fb",
  },
  {
    id: "coderbyte",
    name: "Coderbyte",
    category: "Coding tests",
    blurb: "Coding challenges and take-home projects from a large question library.",
    fields: DEV,
    website: "https://coderbyte.com",
    tint: "#5a4fcf",
  },
  {
    id: "hackerearth",
    name: "HackerEarth",
    category: "Coding tests",
    blurb: "Coding assessments and hackathons for engineering hiring.",
    fields: DEV,
    website: "https://www.hackerearth.com",
    tint: "#323754",
  },
  {
    id: "karat",
    name: "Karat",
    category: "Live coding",
    blurb: "Technical interviews run for you by professional interviewers.",
    fields: DEV,
    website: "https://karat.com",
    tint: "#0b5cff",
  },
  {
    id: "byteboard",
    name: "Byteboard",
    category: "Work samples",
    blurb: "Project-based technical interviews that mirror real engineering work.",
    fields: DEV,
    website: "https://byteboard.dev",
    tint: "#ff6b4a",
  },
  {
    id: "vervoe",
    name: "Vervoe",
    category: "Work samples",
    blurb: "Job simulations candidates complete like real tasks, graded automatically.",
    fields: ALL,
    website: "https://vervoe.com",
    tint: "#7b3fe4",
  },
  {
    id: "toggl-hire",
    name: "Toggl Hire",
    category: "Work samples",
    blurb: "Short skills tests and homework tasks to screen candidates.",
    fields: BUSINESS,
    website: "https://toggl.com/hire",
    tint: "#e57cd8",
  },
  {
    id: "imocha",
    name: "iMocha",
    category: "Skills & aptitude",
    blurb: "Skills tests across technical, functional and language skills.",
    fields: ALL,
    website: "https://www.imocha.io",
    tint: "#ff7a00",
  },
  {
    id: "mettl",
    name: "Mercer | Mettl",
    category: "Skills & aptitude",
    blurb: "Aptitude, technical and proctored online exams.",
    fields: ALL,
    website: "https://mettl.com",
    tint: "#00857c",
  },
  {
    id: "criteria",
    name: "Criteria",
    category: "Skills & aptitude",
    blurb: "Cognitive aptitude, personality and skills tests.",
    fields: BUSINESS,
    website: "https://www.criteriacorp.com",
    tint: "#1f3c88",
  },
];

export const findTool = (id?: string) => TOOLS.find((t) => t.id === id);

/** A few tools that suit this job's field, best first, always including `chosen`. */
export function suggestedTools(field: string, chosen?: string, count = 4): AssessmentTool[] {
  const fits = TOOLS.filter((t) => t.fields.includes(field));
  const list = (fits.length >= count ? fits : [...fits, ...TOOLS.filter((t) => !fits.includes(t))]).slice(0, count);
  const pick = findTool(chosen);
  return pick && !list.includes(pick) ? [...list.slice(0, count - 1), pick] : list;
}

/** Link to the Marketplace that brings the choice back to this candidate's booking page. */
export const marketplaceHref = (postId: string, candidateId: string) =>
  `/company/marketplace?for=${encodeURIComponent(`${postId}/${candidateId}`)}`;

export const scheduleHref = (postId: string, candidateId: string, tool?: string) =>
  `/company/interviews/${encodeURIComponent(postId)}/${encodeURIComponent(candidateId)}/schedule${
    tool ? `?stage=technical&tool=${encodeURIComponent(tool)}` : ""
  }`;
