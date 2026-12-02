import { Hero } from "@/components/hero";
import { Workflow } from "@/components/workflow";
import { Elevation } from "@/components/elevation";
import { Sample } from "@/components/sample";
import { Testimonials } from "@/components/testimonials";
import { Author } from "@/components/author";
import { Pricing } from "@/components/pricing";
import { Colophon } from "@/components/colophon";

export default function Home() {
  return (
    <>
      <Hero />
      <Workflow />
      <Elevation />
      <Sample />
      <Testimonials />
      <Author />
      <Pricing />
      <Colophon />
    </>
  );
}
