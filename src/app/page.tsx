import Hero from "@/components/Hero";
import BentoGrid from "@/components/BentoGrid";
import LogicEngine from "@/components/LogicEngine";
import Features from "@/components/Features";
import Calculator from "@/components/Calculator";
import Pricing from "@/components/Pricing";
import Footer from "@/components/Footer";
import CursorSpotlight from "@/components/CursorSpotlight";

export default function Home() {
  return (
    <>
      <CursorSpotlight />
      <Hero />
      <BentoGrid />
      <LogicEngine />
      <Features />
      <Calculator />
      <Pricing />
      <Footer />
    </>
  );
}
