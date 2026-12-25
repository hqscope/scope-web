import type { FileKind } from "@/components/icons";

export type CourseItem = {
  title: string;
  course: string;
  kind: FileKind;
  meta: string;
  excerpt: string;
};

const slides: CourseItem = {
  title: "Midterm 1 review slides",
  course: "STAT 134",
  kind: "pdf",
  meta: "Lecture 14",
  excerpt:
    "Review sample spaces, conditional probability, and Bayes’ rule. Bring your questions to the review session on Tuesday.",
};

const midterm: CourseItem = {
  title: "Midterm logistics and formula sheet rules",
  course: "STAT 134",
  kind: "announcement",
  meta: "Announcement",
  excerpt:
    "Midterm 1 is Thursday during lecture. You can bring one double-sided handwritten formula sheet. Please bring your student ID.",
};

const officeHours: CourseItem = {
  title: "Office hours schedule",
  course: "DATA C100",
  kind: "page",
  meta: "Course page",
  excerpt:
    "Drop by the lab Monday through Thursday, 2 to 4 p.m. Bring your notebook and the last cell you ran.",
};

const lab: CourseItem = {
  title: "Lab 5: Grouping and pivot tables",
  course: "DATA C100",
  kind: "assignment",
  meta: "Due Thursday",
  excerpt:
    "Group the trips by starting station. Make a pivot table of ride counts by station and day of the week.",
};

const homework: CourseItem = {
  title: "Homework 6: Joint distributions",
  course: "STAT 134",
  kind: "assignment",
  meta: "Due Friday",
  excerpt:
    "For each table, find both marginal distributions. Explain how you can tell whether the two variables are independent.",
};

const recent: CourseItem[] = [
  homework,
  slides,
  lab,
  {
    title: "Reading: Reconstruction and its limits",
    course: "HIST 7B",
    kind: "pdf",
    meta: "Week 8",
    excerpt:
      "Read pages 41 to 58. Pick a passage that connects federal policy to everyday life in the South.",
  },
];

const materials: CourseItem[] = [
  ...recent,
  midterm,
  officeHours,
  {
    title: "Midterm 1 study guide",
    course: "CHEM 3A",
    kind: "pdf",
    meta: "Week 7",
    excerpt:
      "Practice drawing the two chair forms of cyclohexane. Label the axial and equatorial positions in each.",
  },
  {
    title: "Lecture 12: Conditional expectation",
    course: "STAT 134",
    kind: "video",
    meta: "48 min",
    excerpt:
      "At 12:40, we use a tree diagram to find the expected number of rolls of a die before the first six.",
  },
  {
    title: "Reaction mechanisms practice set",
    course: "CHEM 3A",
    kind: "pdf",
    meta: "Discussion 6",
    excerpt:
      "For each reaction, show the electron movement with curved arrows and identify the nucleophile.",
  },
  {
    title: "Syllabus",
    course: "CHEM 3A",
    kind: "page",
    meta: "Course page",
    excerpt:
      "Lecture meets Monday, Wednesday, and Friday. Please attend your assigned discussion section each week.",
  },
  {
    title: "Project 1: Housing prices",
    course: "DATA C100",
    kind: "page",
    meta: "Project spec",
    excerpt:
      "Explore the relationship between floor area and sale price. Include a scatterplot and a short interpretation.",
  },
  {
    title: "Quiz 4: Stereochemistry",
    course: "CHEM 3A",
    kind: "quiz",
    meta: "Opens Monday",
    excerpt:
      "Review stereocenters and the rules for assigning R and S configurations. You have 15 minutes once you begin.",
  },
  {
    title: "Essay 2 prompt",
    course: "HIST 7B",
    kind: "assignment",
    meta: "Due Oct 31",
    excerpt:
      "Compare two primary sources from this month’s readings. Whose experiences are missing from the record?",
  },
  {
    title: "Bayes’ rule worked examples",
    course: "STAT 134",
    kind: "pdf",
    meta: "Section 9",
    excerpt:
      "A coin is drawn from a jar of fair and weighted coins. How does seeing three heads change your estimate of which coin you drew?",
  },
];

const answers = [
  {
    match: /\b(?:midterm|exam)s?(?![a-z])/i,
    text: "The STAT 134 midterm is Thursday during lecture. You can bring one double-sided handwritten formula sheet.",
    sources: [midterm],
  },
  {
    match: /office hours/i,
    text: "DATA C100 office hours are Monday through Thursday from 2 to 4 p.m. in the lab.",
    sources: [officeHours],
  },
  {
    match: /\b(?:due|homework|hw|labs?)(?![a-z])/i,
    text: "Lab 5 is due Thursday and Homework 6 is due Friday.",
    sources: [lab, homework],
  },
];

export function sampleAnswer(query: string) {
  const answer = answers.find(({ match }) => match.test(query));
  const course = materials.find((item) =>
    query.toLowerCase().includes(item.course.toLowerCase()),
  )?.course;
  if (course && !answer?.sources.some((item) => item.course === course)) return;
  return answer;
}

const stopWords = new Set(
  "a an the is are when what where how do does my i for to of in on and".split(" "),
);

export function search(query: string) {
  if (!query.trim()) return recent;
  const terms = query
    .toLowerCase()
    .replace(/\bhw\b/g, "homework")
    .split(/[\s?,]+/)
    .filter((term) => term && !stopWords.has(term));
  if (!terms.length) return [];
  return materials
    .filter(({ title, course, meta, kind }) => {
      const line = `${title} ${course} ${meta} ${kind}`.toLowerCase();
      return terms.every((term) => line.includes(term));
    })
    .slice(0, 5);
}
