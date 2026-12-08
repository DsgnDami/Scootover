/**
 * Job posts a company creates, plus the rules used to draft and price them.
 */

export const FIELDS = ["Software Development", "Design", "Sales", "Marketing", "Finance", "Operations"] as const;
export const LEVELS = ["Junior", "Mid-level", "Senior", "Lead"] as const;
export const WORKPLACES = ["On-site", "Hybrid", "Remote"] as const;
export const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"] as const;
export const PAY_PERIODS = ["Annually", "Monthly", "Hourly"] as const;
export const CURRENCIES = ["€", "$", "£"] as const;

export const MIN_SKILLS = 5;
export const MAX_SKILLS = 7;

/** The editable parts of a Scooty-drafted post; lists hold one bullet per item. */
export interface PostSections {
  about: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
}

export type PostStatus = "draft" | "active" | "closed" | "archived";

export interface JobPost {
  id: string;
  status: PostStatus;
  title: string;
  field: string;
  /** Free-text description from the three-step form. */
  description: string;
  level: string;
  /** "Who's hiring?" */
  hiringFor: string;
  workplace: string;
  location: string;
  jobType: string;
  skills: string[];
  payPeriod: string;
  currency: string;
  salaryMin?: number;
  salaryMax?: number;
  /** Set when Scooty drafted the post, in place of `description`. */
  sections?: PostSections;
  /** File or link the description should come from (not read yet). */
  importedFrom?: string;
  /** When it was published. */
  listedAt?: string;
  hired: number;
}

export interface PostContext {
  /** Legal / full company name, e.g. "Logitech Ireland". */
  company: string;
  /** Short name, e.g. "Logitech". */
  shortName: string;
  bio: string;
  city: string;
  country: string;
  currency: string;
}

export const newPost = (ctx: PostContext): JobPost => ({
  id: crypto.randomUUID(),
  status: "draft",
  title: "",
  field: "",
  description: "",
  level: "Senior",
  hiringFor: ctx.company,
  workplace: "On-site",
  location: "",
  jobType: "Full-time",
  skills: [],
  payPeriod: "Annually",
  currency: ctx.currency,
  hired: 0,
});

/**
 * Placeholder pay bands (annual, senior level, whole currency units).
 * TODO: replace with real market data per role, level and region.
 */
const SENIOR_BANDS: Record<string, [min: number, max: number]> = {
  "Software Development": [110_000, 130_000],
  Design: [70_000, 85_000],
  Sales: [65_000, 80_000],
  Marketing: [60_000, 75_000],
  Finance: [75_000, 90_000],
  Operations: [60_000, 75_000],
};
const LEVEL_FACTOR: Record<string, number> = { Junior: 0.6, "Mid-level": 0.8, Senior: 1, Lead: 1.2 };
const YEARS: Record<string, number> = { Junior: 1, "Mid-level": 3, Senior: 5, Lead: 8 };

/** Suggested annual salary range, or undefined when there's nothing to base it on. */
export function suggestSalary(post: Pick<JobPost, "field" | "level" | "payPeriod">) {
  const band = SENIOR_BANDS[post.field];
  if (!band || post.payPeriod !== "Annually") return undefined;
  const scale = (n: number) => Math.round((n * (LEVEL_FACTOR[post.level] ?? 1)) / 1000) * 1000;
  return { salaryMin: scale(band[0]), salaryMax: scale(band[1]) };
}

export function isSuggestedSalary(post: JobPost) {
  const s = suggestSalary(post);
  return !!s && s.salaryMin === post.salaryMin && s.salaryMax === post.salaryMax;
}

/** "€2,000" */
export const formatMoney = (currency: string, n: number) => `${currency}${n.toLocaleString("en-IE")}`;

export const salaryRange = (post: JobPost) =>
  post.salaryMin && post.salaryMax ? `${formatMoney(post.currency, post.salaryMin)} – ${formatMoney(post.currency, post.salaryMax)}` : "Salary not set";

export type PostErrors = Partial<Record<keyof JobPost | "salary", string>>;

/** Checks for each form step; an empty object means the step is complete. */
export const validate = {
  details: (p: JobPost): PostErrors => ({
    ...(p.title.trim() ? {} : { title: "Add a job title." }),
    ...(p.field ? {} : { field: "Choose a field." }),
  }),
  description: (p: JobPost): PostErrors => ({
    ...(p.description.trim() ? {} : { description: "Describe the role." }),
    ...(p.hiringFor.trim() ? {} : { hiringFor: "Add the company that’s hiring." }),
    ...(p.location.trim() ? {} : { location: "Add a location, or type ‘remote’." }),
  }),
  pay: (p: JobPost): PostErrors => ({
    ...(p.skills.length >= MIN_SKILLS ? {} : { skills: `Add at least ${MIN_SKILLS} skills.` }),
    ...(p.salaryMin && p.salaryMax && p.salaryMin <= p.salaryMax
      ? {}
      : { salary: "Enter a salary range, lowest amount first." }),
  }),
};

/** "Just now", "1 hour ago", "3 days ago". */
export function timeAgo(iso: string | undefined) {
  if (!iso) return "—";
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  const ago = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  if (mins < 1) return "Just now";
  if (mins < 60) return ago(mins, "min");
  if (mins < 1440) return ago(Math.floor(mins / 60), "hour");
  return ago(Math.floor(mins / 1440), "day");
}

/** Days companies have to choose a recruiter, from Figma's "3 Days Left" an hour after listing. */
const BID_WINDOW_DAYS = 3;

/** "3 Days Left to Accept Bids". A guide only: bids aren't closed when it passes. */
export function bidDeadline(listedAt: string | undefined) {
  if (!listedAt) return "—";
  const elapsed = (Date.now() - new Date(listedAt).getTime()) / 86_400_000;
  const left = Math.ceil(BID_WINDOW_DAYS - elapsed);
  return left > 0 ? `${left} Day${left === 1 ? "" : "s"} Left to Accept Bids` : "Deadline passed";
}

/* ------------------------------------------------------------------ */
/* Scooty drafting                                                     */
/* ------------------------------------------------------------------ */

export const SUGGESTED_ROLES = ["Product Designer", "Frontend Engineer", "Account Executive"];

interface RoleTemplate {
  match: RegExp;
  field: string;
  responsibilities: (company: string) => string[];
  /** Follows the "N+ years" line. */
  experience: string;
  requirements: string[];
}

const TEMPLATES: RoleTemplate[] = [
  {
    match: /design/i,
    field: "Design",
    responsibilities: (c) => [
      "Own end-to-end design for a core product area, from discovery to shipped UI",
      "Turn customer research and data into clear flows, prototypes and polished interfaces",
      "Partner closely with product managers and engineers to ship and iterate quickly",
      `Help evolve the ${c} design system with reusable patterns`,
    ],
    experience: "designing digital products, with a portfolio that shows your process",
    requirements: [
      "Strong interaction and visual design craft in Figma",
      "Confident presenting work and taking feedback from stakeholders",
      "Experience with hardware-connected or companion apps is a plus",
    ],
  },
  {
    match: /engineer|developer|software/i,
    field: "Software Development",
    responsibilities: (c) => [
      "Build, test and ship features from first idea to production",
      "Work with designers and product managers to shape what gets built",
      "Keep our applications fast, accessible and reliable",
      `Help raise engineering standards across ${c} through code review`,
    ],
    experience: "building and shipping production software",
    requirements: [
      "Strong knowledge of modern frameworks, testing and version control",
      "Clear communication with technical and non-technical teammates",
      "Experience mentoring other engineers is a plus",
    ],
  },
  {
    match: /sales|account|business development/i,
    field: "Sales",
    responsibilities: (c) => [
      "Own the full sales cycle, from first conversation to signed deal",
      "Build and manage a healthy pipeline in your market",
      "Work with marketing and customer success to grow key accounts",
      `Bring customer feedback back to the ${c} product team`,
    ],
    experience: "in a quota-carrying sales role, with a record of hitting target",
    requirements: [
      "Confident running discovery calls, demos and negotiations",
      "Organised, with good habits in a CRM",
      "Experience selling in this market is a plus",
    ],
  },
];

const GENERIC: Omit<RoleTemplate, "match"> = {
  field: "Operations",
  responsibilities: (c) => [
    "Own the day-to-day work of the role and its results",
    "Plan priorities with your manager and the wider team",
    "Find and fix what slows the team down",
    `Share what you learn across ${c}`,
  ],
  experience: "in a similar role",
  requirements: [
    "Organised and comfortable managing your own priorities",
    "Clear written and spoken communication",
    "Experience in this industry is a plus",
  ],
};

/** First one or two sentences, for a short company intro. */
const firstSentences = (text: string, n: number) => (text.match(/[^.!?]+[.!?]+/g) ?? [text]).slice(0, n).join("").trim();

/**
 * STUB — drafts a post from a fixed template per role family.
 * TODO: call the Scooty assistant API; nothing here is generated by AI.
 */
export function draftWithScooty(role: string, ctx: PostContext): JobPost {
  const template = TEMPLATES.find((t) => t.match.test(role)) ?? GENERIC;
  const team = `You’ll join a team${ctx.city ? ` in ${ctx.city}` : ""} that cares about craft and building things people use every day.`;
  const intro = ctx.bio.trim() ? firstSentences(ctx.bio, 2) : `${ctx.shortName} is hiring ${/^[aeiou]/i.test(role) ? "an" : "a"} ${role}.`;
  const post: JobPost = {
    ...newPost(ctx),
    title: role,
    field: template.field,
    workplace: "Hybrid",
    location: [ctx.city, ctx.country].filter(Boolean).join(", "),
    sections: {
      about: `${intro} ${team}`,
      responsibilities: template.responsibilities(ctx.shortName),
      requirements: [`${YEARS.Senior}+ years ${template.experience}`, ...template.requirements],
      benefits: [
        `Hybrid working from the ${ctx.city || ctx.shortName} office`,
        "Health insurance for you and your family",
        "Pension contribution and annual bonus",
        `Discounts on ${ctx.shortName} products`,
      ],
    },
  };
  return { ...post, ...suggestSalary(post) };
}

export const TWEAKS = ["Make it more senior", "Open to remote", "Shorter and punchier"] as const;
export type Tweak = (typeof TWEAKS)[number];

/** STUB — applies one of the fixed tweaks. Returns the new post and what Scooty says about it. */
export function applyTweak(post: JobPost, tweak: Tweak): { post: JobPost; reply: string } {
  const s = post.sections;
  if (!s) return { post, reply: "There’s no draft to change yet." };

  if (tweak === "Make it more senior") {
    const level = LEVELS[LEVELS.indexOf(post.level as (typeof LEVELS)[number]) + 1];
    if (!level) return { post, reply: `This role is already at ${post.level} level, the most senior I can set.` };
    const requirements = s.requirements.map((r) => r.replace(/^\d+\+ years/, `${YEARS[level]}+ years`));
    const next = { ...post, level, sections: { ...s, requirements } };
    // Only move the salary if the company hasn't set its own.
    const repriced = isSuggestedSalary(post) ? { ...next, ...suggestSalary(next) } : next;
    return { post: repriced, reply: `Done. It’s now a ${level} level role asking for ${YEARS[level]}+ years.` };
  }

  if (tweak === "Open to remote") {
    if (post.workplace === "Remote") return { post, reply: "This role is already open to remote." };
    const benefits = s.benefits.map((b) =>
      b.replace(/^Hybrid working from (.*)$/, "Remote working, with the option to use $1"),
    );
    return {
      post: { ...post, workplace: "Remote", sections: { ...s, benefits } },
      reply: "Done. The role is now listed as remote.",
    };
  }

  const shorter = {
    about: firstSentences(s.about, 1),
    responsibilities: s.responsibilities.slice(0, 3),
    requirements: s.requirements.slice(0, 3),
    benefits: s.benefits.slice(0, 3),
  };
  if (JSON.stringify(shorter) === JSON.stringify(s)) return { post, reply: "This is as short as I can make it." };
  return { post: { ...post, sections: shorter }, reply: "Done. I cut the intro and kept the top three points in each list." };
}
