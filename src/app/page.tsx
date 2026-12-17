import { Experience } from "@/components/experience";
import { InfoCard } from "@/components/info-card";
import { Contact } from "@/components/contact";
import { Portrait } from "@/components/portrait";
import { Shell } from "@/components/shell";
import { SolarSystem } from "@/components/orbit/solar-system";
import { site } from "@/content/site";

export default function Home() {
  return (
    <main>
      <SolarSystem />
      <Shell>
        <span id="content" tabIndex={-1} className="-mb-12 scroll-mt-20" />
        <section id="about" className="flex scroll-mt-20 flex-col items-center gap-6 pt-10 md:flex-row md:justify-between md:gap-12">
          {/* The photo sits above the text on phones, to its right on wider screens */}
          <div className="order-2 flex flex-col gap-4 md:order-1">
            <h2 className="text-3xl font-bold">About</h2>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{site.intro}</p>
          </div>
          <div className="order-1 md:order-2">
            <Portrait />
          </div>
        </section>

        <Experience />

        <div className="grid gap-5 md:grid-cols-2">
          <InfoCard
            id="writing"
            label="Writing"
            title="A wallet can lose money without a single error in the logs."
            href={`${site.linkedin}recent-activity/all/`}
            linkText="Read my posts on LinkedIn"
          >
            Two payments arrive in the same moment. Both read the same balance. One disappears.
          </InfoCard>
          <InfoCard
            id="teaching"
            label="Teaching"
            title="Frontend Engineering Tutor, ProTech Rise Academy"
            href={site.academy}
            linkText="Apply on the ProTech Rise Academy website"
          >
            I teach frontend engineering to students at ProTech Rise Academy, an online tech bootcamp for young Africans.
          </InfoCard>
        </div>

        <Contact />
      </Shell>
    </main>
  );
}
