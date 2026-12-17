import { Shell } from "@/components/shell";
import { SolarSystem } from "@/components/orbit/solar-system";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/content/site";

const button = "h-11 px-6 text-[15px] font-semibold";

export default function Home() {
  return (
    <main>
      <SolarSystem />
      <Shell>
      <section id="about" className="flex scroll-mt-6 flex-col gap-4 pt-10">
        <h2 className="text-3xl font-bold">About</h2>
        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{site.intro}</p>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section id="writing" className="flex scroll-mt-6 flex-col gap-3 rounded border bg-card p-7">
          <h2 className="font-mono text-xs text-muted-foreground">Writing</h2>
          <h3 className="text-2xl font-bold">A wallet can lose money without a single error in the logs.</h3>
          <p className="grow leading-relaxed text-muted-foreground">
            Two payments arrive in the same moment. Both read the same balance. One disappears.
          </p>
          <a href={`${site.linkedin}recent-activity/all/`} className="text-primary hover:underline">
            Read my posts on LinkedIn
          </a>
        </section>
        <section id="teaching" className="flex scroll-mt-6 flex-col gap-3 rounded border bg-card p-7">
          <h2 className="font-mono text-xs text-muted-foreground">Teaching</h2>
          <h3 className="text-2xl font-bold">Frontend Engineering Tutor, ProTech Rise Academy</h3>
          <p className="leading-relaxed text-muted-foreground">
            I teach frontend engineering to students at ProTech Rise Academy, an online tech bootcamp for young Africans.
          </p>
        </section>
      </div>

      <section id="contact" className="flex scroll-mt-6 flex-col gap-5">
        <h2 className="text-3xl font-bold">Get in touch</h2>
        <p className="max-w-xl leading-relaxed text-muted-foreground">{site.description}</p>
        <div className="flex flex-wrap gap-3">
          <a href={site.linkedin} className={buttonVariants({ className: button })}>
            LinkedIn
          </a>
          <a href={site.x} className={buttonVariants({ variant: "outline", className: button })}>
            X
          </a>
        </div>
      </section>
      </Shell>
    </main>
  );
}
