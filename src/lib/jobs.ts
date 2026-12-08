/**
 * Mock job listings for Explore Jobs, matching the Figma "Bidding" frames.
 * TODO: replace with the jobs API once a backend exists.
 */

export interface CompanySummary {
  name: string;
  about: string;
  /** Square logo tile used in job cards (44×44). */
  logo: string;
  /** Bare logo mark used in the job drawer (24px) and bid panel (32px). */
  mark?: string;
  markLg?: string;
  /** Small tile in the contract header (16px). */
  tile?: string;
  /** Glyph shown on the round badge in offer letters. */
  badge?: string;
  /** Handwritten signature image for agreements; without one the name is typeset. */
  signature?: string;
  rating: number;
  allStarReviews: number;
  location: string;
  country: string;
  jobsListed: number;
  spent: string;
  hires: number;
}

export interface JobListing {
  id: string;
  title: string;
  /** Short title shown on cards ("Full Stack Dev."). */
  shortTitle: string;
  company: CompanySummary;
  currency: string;
  /** Annual salary in whole currency units: the lower end when there's a range. */
  salary: number;
  /** Upper end of the annual range, if the company gave one. */
  salaryMax?: number;
  /** Pay as advertised when it isn't annual, e.g. "€40–50/hr". */
  payLabel?: string;
  experience: string;
  workMode: string;
  location: string;
  employment: string;
  category: string;
  listed: string;
  /** Current bid amount shown in the company panel; new jobs show the minimum bid instead. */
  bidAmount?: number;
  about: string[];
  responsibilities: string[];
  qualifications: string[];
  benefits?: string[];
  skills?: string[];
  /** What Scooty suggests while viewing this job. */
  scootyHint?: { highlight: string; text: string; caveat: string };
}

/** Platform rule: bids must be at least 10% of the role's annual salary. */
export const MIN_BID_RATE = 0.1;

export const minimumBid = (job: JobListing) => Math.round(job.salary * MIN_BID_RATE);

const inThousands = (n: number) => `${Math.round(n / 100) / 10}`;

/** "120k", or "110–130k" for a range. */
export const formatSalary = (job: JobListing) =>
  job.salaryMax && job.salaryMax !== job.salary
    ? `${inThousands(job.salary)}–${inThousands(job.salaryMax)}k`
    : `${inThousands(job.salary)}k`;

/** Full annual figures, e.g. "€110,000 – €130,000". */
export const annualSalary = (job: JobListing) =>
  [job.salary, ...(job.salaryMax && job.salaryMax !== job.salary ? [job.salaryMax] : [])]
    .map((n) => `${job.currency}${n.toLocaleString("en-IE")}`)
    .join(" – ");

const logitech: CompanySummary = {
  name: "Logitech",
  about:
    "Logitech is a global leader in designing and manufacturing computer peripherals and digital accessories that connect people to the digital world.",
  logo: "/logos/logitech.svg",
  mark: "/logos/logitech-mark.svg",
  markLg: "/logos/logitech-mark-32.svg",
  tile: "/logos/logitech-tile-16.svg",
  badge: "/logos/logitech-g.png",
  signature: "/contracts/logitech-signature.png",
  rating: 5,
  allStarReviews: 6,
  location: "Dublin 1",
  country: "Ireland",
  jobsListed: 10,
  spent: "2000k",
  hires: 10,
};

const apple: CompanySummary = {
  name: "Apple Ireland",
  about:
    "Apple Ireland is Apple’s European headquarters in Cork, home to teams across design, operations and engineering.",
  logo: "/logos/apple.svg",
  rating: 5,
  allStarReviews: 6,
  location: "Dublin 1",
  country: "Ireland",
  jobsListed: 10,
  spent: "2000k",
  hires: 10,
};

const fullStackAbout = [
  "We are seeking an experienced Full Stack Developer to join our dynamic and talented team.",
  "As a Full Stack Developer at Logitech, you will be responsible for developing and maintaining web applications that deliver a seamless user experience. You will work on both the front-end and back-end components, ensuring high performance and responsiveness.",
];

const fullStackResponsibilities = [
  "Design, develop, and maintain web applications using modern frameworks and technologies.",
  "Collaborate with cross-functional teams to define, design, and ship new features.",
  "Write clean, scalable, and efficient code.",
  "Ensure the performance, quality, and responsiveness of applications.",
  "Identify and correct bottlenecks and fix bugs.",
  "Stay updated with emerging trends and technologies in the industry.",
];

const fullStackQualifications = [
  "Bachelor’s degree in Computer Science, Engineering, or a related field, or equivalent.",
  "Proven experience as a Full Stack Developer or similar role.",
  "Proficiency in front-end technologies (e.g., HTML, CSS, JavaScript, React, Angular).",
  "Strong experience with back-end development (e.g., Node.js, Python, Ruby, Java, C#).",
  "Familiarity with database technologies (e.g., MySQL, PostgreSQL, MongoDB).",
  "Experience with cloud services (e.g., AWS, Azure, Google Cloud).",
  "Solid understanding of web architecture, HTTP, and RESTful APIs.",
  "Knowledge of version control systems (e.g., Git).",
  "Excellent problem-solving skills and attention to detail.",
  "Strong communication and collaboration skills.",
];

const designer = (id: string): JobListing => ({
  id,
  title: "Product Designer",
  shortTitle: "Product Designer",
  company: apple,
  currency: "€",
  salary: 120_000,
  experience: "4 years Exp.",
  workMode: "Remote",
  location: "Dublin 1, Dublin, Ireland",
  employment: "Permanent",
  category: "Design",
  listed: "1 hour ago",
  bidAmount: 2000,
  about: [
    "We are looking for a Product Designer to shape end-to-end experiences across Apple’s services in Ireland.",
  ],
  responsibilities: [
    "Own product flows from discovery through to shipped UI.",
    "Prototype and test ideas with users and partner teams.",
    "Contribute to and evolve the design system.",
  ],
  qualifications: [
    "4+ years of product design experience.",
    "A portfolio showing end-to-end product work.",
    "Strong interaction and visual design skills.",
  ],
});

export const JOBS: JobListing[] = [
  {
    id: "logitech-full-stack",
    title: "Full Stack Developer",
    shortTitle: "Full Stack Dev.",
    company: logitech,
    currency: "€",
    salary: 120_000,
    experience: "4 years Exp.",
    workMode: "Remote",
    location: "Dublin 1, Dublin, Ireland",
    employment: "Permanent",
    category: "Software Development",
    listed: "1 hour ago",
    bidAmount: 2000,
    about: fullStackAbout,
    responsibilities: fullStackResponsibilities,
    qualifications: fullStackQualifications,
    scootyHint: {
      highlight: "Emily Bennett",
      text: "from your candidates fits this Full Stack, 8 years, Dublin, available now.",
      caveat: "Matched on stated skills and location whether she’s right is your call.",
    },
  },
  designer("apple-product-designer"),
  designer("apple-product-designer-2"),
];

