import DashboardPreview from "@/components/landing/DashboardPreview";
import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import IntegrationsSection from "@/components/landing/IntegrationsSection";
import BenefitsSection from "@/components/landing/BenefitsSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import TrustSection from "@/components/landing/TrustSection";
import FAQSection from "@/components/landing/FAQSection";
import CTASection from "@/components/landing/CTASection";
import FooterSection from "@/components/landing/FooterSection";
import SecuritySection from "@/components/landing/SecuritySection";
import "@/components/landing/homepage.css";

const Index = () => (
  <div className="fintech-theme fintech-public min-h-screen bg-background text-foreground antialiased">
    <Navbar />
    <main>
      <HeroSection />
      <DashboardPreview />
      <HowItWorksSection />
      <TrustSection />
      <IntegrationsSection />
      <BenefitsSection />
      <SecuritySection />
      <FAQSection />
      <CTASection />
    </main>
    <FooterSection />
  </div>
);

export default Index;
