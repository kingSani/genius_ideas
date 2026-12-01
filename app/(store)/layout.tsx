import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

// Brand Color Palette extracted from Genius Ideas Logo:
// Primary Black: #000000
// Deep Brand Teal: #0D8A8A
// Dark Monoline Ink: #071919
// Stark White: #FFFFFF
// Light Neutral Surface: #F4F6F6
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 bg-white text-black font-sans antialiased selection:bg-[#0D8A8A] selection:text-white">
      {/* TOP ANNOUNCEMENT BAR (Adidas Style) */}
      <div className="bg-black text-white text-[11px] font-bold tracking-[0.15em] uppercase py-2.5 px-4 text-center border-b border-white/15">
        PREMIUM MERCHANDISE AGENCY &bull; RETAIL ORIGINALS &amp; B2B BULK
        PRODUCTION
      </div>

      {/* STICKY MAIN HEADER */}
      <Header />

      {children}

      <Footer />
    </div>
  );
}
