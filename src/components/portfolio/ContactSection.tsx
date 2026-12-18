import HeroActions from "./HeroActions";
import { CONTACT } from "@/content/data";

export default function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-24 pt-28">
      <h2 id="contact-heading" className="font-heading text-2xl font-semibold tracking-tight">
        Get in touch
      </h2>
      <p className="mt-4 max-w-xl text-muted-foreground">
        Have a role or a project in mind? Send me a note at{" "}
        <a href={`mailto:${CONTACT.email}`} className="text-foreground underline underline-offset-4 hover:text-primary">
          {CONTACT.email}
        </a>
        .
      </p>
      <HeroActions />
    </section>
  );
}
