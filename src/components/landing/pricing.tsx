"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Pricing() {
  const pathname = usePathname();
  const region = pathname.split("/")[1] || "de";

  return (
    <div className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white">Pricing</h2>
          <p className="mt-2 text-lg text-gray-400">
            Choose the plan that's right for you.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6 text-center">
            <h3 className="text-2xl font-bold text-white mb-4">Basic</h3>
            <p className="text-5xl font-extrabold text-cyan-400 mb-4">$86</p>
            <p className="text-gray-400 mb-6">per month</p>
            <ul className="text-lg text-white space-y-2">
              <li>10 reviews per month</li>
              <li>AI-powered legal assistant</li>
              <li>Basic support</li>
            </ul>
            <Link
              href={`/${region}/dashboard`}
              className="mt-8 inline-block bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-full"
            >
              Get Started
            </Link>
          </div>
          <div className="bg-cyan-500/10 border border-cyan-400/50 rounded-lg p-6 text-center scale-105">
            <h3 className="text-2xl font-bold text-white mb-4">Pro</h3>
            <p className="text-5xl font-extrabold text-cyan-400 mb-4">$899</p>
            <p className="text-gray-400 mb-6">per month</p>
            <ul className="text-lg text-white space-y-2">
              <li>50 reviews per month</li>
              <li>AI-powered legal assistant</li>
              <li>Priority support</li>
            </ul>
            <Link
              href={`/${region}/dashboard`}
              className="mt-8 inline-block bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-full"
            >
              Get Started
            </Link>
          </div>
          <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6 text-center">
            <h3 className="text-2xl font-bold text-white mb-4">Enterprise</h3>
            <p className="text-5xl font-extrabold text-cyan-400 mb-4">
              Contact Us
            </p>
            <p className="text-gray-400 mb-6">for custom pricing</p>
            <ul className="text-lg text-white space-y-2">
              <li>Unlimited reviews</li>
              <li>AI-powered legal assistant</li>
              <li>Dedicated support</li>
            </ul>
            <Link
              href={`/${region}/dashboard`}
              className="mt-8 inline-block bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-full"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
