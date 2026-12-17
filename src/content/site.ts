import type { StaticImageData } from "next/image";

import ciaAsk from "@/assets/work/cia-ask.jpg";
import ciaSignin from "@/assets/work/cia-signin.jpg";
import hrmsSignin from "@/assets/work/hrms-signin.jpg";
import krownHome from "@/assets/work/krown-home.jpg";
import krownProducts from "@/assets/work/krown-products.jpg";
import protechHome from "@/assets/work/protech-home.jpg";
import protechTracks from "@/assets/work/protech-tracks.jpg";
import starlinkAdmin from "@/assets/work/starlink-admin.jpg";
import starlinkHome from "@/assets/work/starlink-home.jpg";
import taskEstore from "@/assets/work/task-estore.jpg";
import taskWebsite from "@/assets/work/task-website.jpg";

export const site = {
  name: "Jeremiah Oyebode",
  alias: "Luxry",
  // Netlify sets URL at build time, to the custom domain once there is one
  url: process.env.URL ?? "http://localhost:3000",
  role: "Enterprise Systems Engineer",
  location: "Lagos",
  // A square image in public/. me-head.webp is the cut-out used by portrait.tsx
  photo: "/me.webp",
  // Fixed line breaks: the painted headline is SVG text, which does not wrap
  headlineLines: ["Platforms that", "hold up in", "production."],
  about:
    "I design and run business platforms on Azure: customer portals, billing, internal AI tools and the cloud underneath. I also teach frontend engineering.",
  facts: [
    { value: "300+", label: "portal users" },
    { value: "200+", label: "Starlink kits" },
      ],
  intro:
    "AI can write code. It can't decide what shouldn't be built, what can never be undone, or what to do at 2 a.m. when production breaks.",
  description:
    "I build and run secure, scalable platforms, and use AI to ship them faster.",
  linkedin: "https://www.linkedin.com/in/jeremiah-oyebode-a63a1932a/",
  x: "https://x.com/luxry_01",
  academy: "https://protechrise.com",
  // Shown publicly
  email: "ojeremiah721@gmail.com",
  // A PDF in public/. It has no phone number, like the rest of the site
  resume: "/Jeremiah_Oyebode_Resume.pdf",
  experience: [
    {
      role: "Enterprise Systems Engineer",
      company: "Task Systems Limited",
    },
    {
      role: "Frontend Engineering Tutor",
      company: "ProTech Rise Academy",
    },
    {
      role: "Full-Stack Developer (contract)",
      company: "Luxury gold retail brand",
    },
    {
      role: "Software and Frontend Developer",
      company: "Maziminds",
    },
  ],
};

export type Project = {
  slug: string;
  title: string;
  context: string;
  summary: string;
  description: string;
  stack: string[];
  images: { src: StaticImageData; alt: string }[];
};

export const projects: Project[] = [
  {
    slug: "starlink-portal",
    title: "Starlink Customer Portal",
    context: "Task Systems",
    summary: "Partner and admin portal with live telemetry, wallets and billing.",
    description:
      "A customer-facing partner and admin portal on the Starlink Enterprise API, with live telemetry, role-based access, shared data pools, wallets, online payments with automated reconciliation, and quote-to-invoice billing. It serves over 300 users across 200+ Starlink kits.",
    stack: ["FastAPI", "React", "PostgreSQL", "Azure"],
    images: [
      { src: starlinkHome, alt: "Starlink portal home page" },
      { src: starlinkAdmin, alt: "Starlink admin overview with customer data blurred" },
    ],
  },
  {
    slug: "cia",
    title: "CIA, internal AI assistant",
    context: "Task Systems, internal",
    summary: "Answers questions about customers from company email and files, with sources.",
    description:
      "An internal assistant that answers questions about customers from the company's own Microsoft 365 email and files, with sources. A Microsoft Graph crawler feeds hybrid keyword and vector search with reranking, served by FastAPI and PostgreSQL (pgvector), with a self-hosted language model on Azure, Microsoft sign-in, saved chats and verified answers.",
    stack: ["RAG", "FastAPI", "pgvector", "Microsoft Graph"],
    images: [
      { src: ciaAsk, alt: "CIA question screen" },
      { src: ciaSignin, alt: "CIA sign-in screen" },
    ],
  },
  {
    slug: "krown-and-karat",
    title: "Krown & Karat",
    context: "Online store",
    summary: "Investment gold and fine jewellery, priced against the live market.",
    description:
      "An online store for investment gold and fine jewellery, with gold priced against the live market, checkout, viewing bookings, customer accounts and an admin panel.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Supabase"],
    images: [
      { src: krownHome, alt: "Krown & Karat home page" },
      { src: krownProducts, alt: "Krown & Karat product listing" },
    ],
  },
  {
    slug: "protech-rise-academy",
    title: "ProTech Rise Academy",
    context: "Website and learning platform",
    summary: "Frontend work on the academy's website and its learning platform.",
    description:
      "Contributed to the academy's Next.js frontend and to its learning platform, built on the open-source ClassroomIO LMS: dashboards for admins, programme managers and tutors, course content in the learner view, live classes linked to lessons, and assignment and quiz pages for tutors.",
    stack: ["Next.js", "ClassroomIO"],
    images: [
      { src: protechHome, alt: "ProTech Rise Academy home page" },
      { src: protechTracks, alt: "ProTech Rise Academy course tracks" },
    ],
  },
  {
    slug: "task-systems-website",
    title: "Task Systems website and eStore",
    context: "Task Systems, co-built",
    summary: "Corporate site, product catalogue and content system in one project.",
    description:
      "Co-built the new Task Systems website as a single Django project: the corporate site, a product catalogue with enquiries, and a content system for insights, careers and leadership with a staff admin.",
    stack: ["Django", "Django REST Framework", "PostgreSQL", "Microsoft Graph"],
    images: [
      { src: taskWebsite, alt: "Task Systems website home page" },
      { src: taskEstore, alt: "Task Systems eStore" },
    ],
  },
  {
    slug: "hrms",
    title: "HR Management System",
    context: "Task Systems, internal",
    summary: "Attendance, Microsoft sign-on and automation on an open-source HR platform.",
    description:
      "Deployed and extended our internal HRMS, built on the open-source Horilla platform (Django): biometric and geofence attendance, Microsoft single sign-on and Microsoft Graph automation.",
    stack: ["Django", "Microsoft Entra ID", "Microsoft Graph"],
    images: [{ src: hrmsSignin, alt: "HR system sign-in page" }],
  },
];
