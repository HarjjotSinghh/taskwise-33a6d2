import type { Metadata } from "next";
import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { Quickstart } from "@/components/landing/Quickstart";
import { Endpoints } from "@/components/landing/Endpoints";
import { Signature } from "@/components/landing/Signature";
import { Philosophy } from "@/components/landing/Philosophy";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";
import { PRODUCT } from "@/lib/landing/constants";

export const metadata: Metadata = {
  title: `${PRODUCT.name} — ${PRODUCT.h1}`,
  description: PRODUCT.oneLiner,
  openGraph: {
    title: `${PRODUCT.name} — ${PRODUCT.h1}`,
    description: PRODUCT.oneLiner,
    type: "website"},
  twitter: {
    card: "summary_large_image",
    title: `${PRODUCT.name} — ${PRODUCT.h1}`,
    description: PRODUCT.oneLiner}};

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main" className="bg-background text-[color:var(--design-ink)]">
        <Hero />
        <Quickstart />
        <Endpoints />
        <Signature />
        <Philosophy />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}