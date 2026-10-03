import Hero from "@/components/Hero";
import TrustedCompanies from "@/components/TrustedCompanies";
import Features from "@/components/Features";
import Journey from "@/components/Journey";
import Testimonials from "@/components/Testimonials";
import HowItWorks from "@/components/HowItWorks";
import MarketplacePreview from "@/components/MarketplacePreview";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-black">
      <Hero />
      <TrustedCompanies />
      <Features />
      <HowItWorks />
      <MarketplacePreview />
      <Journey />
      {/* <Testimonials /> */}
    </main>
  );
}
