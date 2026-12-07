
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Testimonials } from "@/components/landing/testimonials";
import { Pricing } from "@/components/landing/pricing";
import { FAQ } from "@/components/landing/faq";
import { CTA } from "@/components/landing/cta";

export default function LandingPage() {
  const pathname = usePathname();
  const region = pathname.split("/")[1] || "de";

  return (
    <div className="min-h-screen text-white">
      <div className="text-center py-20 px-4">
        <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight">
          Reclaim Your Online Reputation
        </h1>

        <p className="mt-4 text-xl text-gray-300 max-w-3xl mx-auto">
          Intelligently manage, analyze, and remove illegitimate Google reviews with the power of AI.
        </p>

        <div className="mt-8 flex justify-center gap-4">
          <Link
            href={`/${region}/dashboard`}
            className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105"
          >
            Go to Dashboard
          </Link>

          <Link
            href={`/${region}/queue`}
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105"
          >
            View Queue
          </Link>
        </div>
      </div>

      <HowItWorks />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTA />

      <footer className="text-center py-8 text-gray-500">
        <p>
          &copy; {new Date().getFullYear()} Zekolli Call Review Manager. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
