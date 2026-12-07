"use client";

export function Testimonials() {
    return (
        <div className="py-20 px-4 bg-gray-900">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-bold text-white">What Our Customers Say</h2>
                    <p className="mt-2 text-lg text-gray-400">Trusted by businesses of all sizes to protect their online reputation.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6">
                        <p className="text-lg text-white">"This tool has been a game-changer for our business. We've been able to remove dozens of illegitimate reviews and our online reputation has never been better."</p>
                        <p className="mt-4 text-cyan-400 font-bold">- John Doe, CEO of Example Inc.</p>
                    </div>
                    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6">
                        <p className="text-lg text-white">"The AI-powered legal assistant is amazing. It saves us hours of time and the takedown notices are incredibly effective."</p>
                        <p className="mt-4 text-cyan-400 font-bold">- Jane Smith, Marketing Manager at another company</p>
                    </div>
                    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6">
                        <p className="text-lg text-white">"I was skeptical at first, but this tool really works. We've seen a significant increase in our Google rating since we started using it."</p>
                        <p className="mt-4 text-cyan-400 font-bold">- A happy customer</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
