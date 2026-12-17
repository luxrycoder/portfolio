import { DrawnIcons } from "@/components/drawn-icons";
import { stackIcons } from "@/components/stack-icons";
import { site } from "@/content/site";

export function Experience() {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <section id="experience" className="flex scroll-mt-20 flex-col gap-4">
        <h2 className="text-2xl font-bold">Experience</h2>
        <ul className="flex flex-col gap-3">
          {site.experience.map((job) => (
            <li key={job.company} className="border-l-2 border-primary/50 pl-3">
              <p className="font-semibold">{job.role}</p>
              <p className="text-sm text-muted-foreground">{job.company}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Stack</h2>
        <DrawnIcons id="stack-icon" icons={stackIcons} names step={0.12} size="size-10" className="flex flex-wrap gap-6 pt-3" />
      </section>
    </div>
  );
}
