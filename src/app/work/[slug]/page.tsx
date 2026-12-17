import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Shell } from "@/components/shell";
import { SiteHeader } from "@/components/site-header";
import { Tags } from "@/components/tags";
import { projects } from "@/content/site";

// Every slug is prerendered, so there is no loading shell to show.
export const instant = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function getProject(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  return projects.find((project) => project.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = await getProject(params);
  return { title: project.title, description: project.summary };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const project = await getProject(params);

  return (
    <Shell>
    <div aria-hidden className="from-black pointer-events-none fixed inset-0 z-50 bg-black" />
    <SiteHeader />
    <main id="content" tabIndex={-1} className="flex flex-col gap-10">
      <header className="flex max-w-3xl flex-col gap-4">
        <Link href="/#work" className="flex items-center gap-1 self-start text-sm text-primary hover:underline">
          <ArrowLeft aria-hidden className="size-4" /> All work
        </Link>
        <p className="font-mono text-xs text-muted-foreground">{project.context}</p>
        <h1 className="text-4xl font-bold sm:text-5xl">{project.title}</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">{project.description}</p>
        <Tags items={project.stack} />
      </header>
      {project.images.map((image) => (
        <Image
          key={image.alt}
          src={image.src}
          alt={image.alt}
          sizes="(min-width: 1152px) 1088px, 100vw"
          className="h-auto w-full rounded border"
        />
      ))}
    </main>
    </Shell>
  );
}
