import { DrawnIcons } from "@/components/drawn-icons";
import { site } from "@/content/site";

const icons = [
  {
    name: "LinkedIn",
    href: site.linkedin,
    path: "M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM6 10v8h3v-8ZM7.5 5.6a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM11 10v8h3v-4.2c0-1 .3-1.7 1.3-1.7s1.200.7 1.2 1.7V18h3v-4.7c0-2.100-.8-3.5-2.9-3.5-1.2 0-2.2.6-2.7 1.4V10Z",
  },
  {
    name: "X",
    href: site.x,
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231ZM17.083 19.77h1.833L7.084 4.126H5.117Z",
  },
  {
    name: "Email",
    href: site.email && `mailto:${site.email}`,
    path: "M3 4.500h18a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1ZM4 7v2l8 5.500L20 9V7l-8 5.500Z",
  },
];

export function Contact() {
  return (
    <section id="contact" className="flex scroll-mt-20 flex-col items-center gap-8 py-2 text-center">
      <h2 className="text-3xl font-bold md:text-5xl">Get in touch</h2>
      <DrawnIcons id="contact-icon" icons={icons} className="flex justify-center gap-5 sm:gap-10 lg:gap-16" size="size-16 sm:size-24 lg:size-36" />
    </section>
  );
}
