"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function CTA() {
    const pathname = usePathname();
    const region = pathname.split('/')[1] || 'de';

    return (
        <div className="py-20 px-4">
            <div className="max-w-7xl mx-auto text-center">
                <h2 className="text-4xl font-bold text-white">Ready to Get Started?</h2>
                <p className="mt-2 text-lg text-gray-400">Take control of your online reputation today.</p>
                <Link href={`/${region}/dashboard`} className="mt-8 inline-block bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-full">
                    Sign Up Now
                </Link>
            </div>
        </div>
    );
}
