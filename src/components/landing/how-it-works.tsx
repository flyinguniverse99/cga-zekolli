"use client";

import { FaSignInAlt, FaPlusCircle, FaGavel, FaCheckCircle } from 'react-icons/fa';

export function HowItWorks() {
    return (
        <div className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-bold text-white">How It Works</h2>
                    <p className="mt-2 text-lg text-gray-400">A simple, streamlined process to manage your online reputation.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div className="text-center">
                        <FaSignInAlt className="text-5xl text-cyan-400 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">1. Sign Up</h3>
                        <p className="text-gray-400">Create an account and connect your Google Profiles.</p>
                    </div>
                    <div className="text-center">
                        <FaPlusCircle className="text-5xl text-cyan-400 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">2. Add Reviews</h3>
                        <p className="text-gray-400">Add reviews to the queue for processing.</p>
                    </div>
                    <div className="text-center">
                        <FaGavel className="text-5xl text-cyan-400 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">3. Initiate Removal</h3>
                        <p className="text-gray-400">Use our AI to generate a takedown notice.</p>
                    </div>
                    <div className="text-center">
                        <FaCheckCircle className="text-5xl text-cyan-400 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">4. Track Progress</h3>
                        <p className="text-gray-400">Monitor the status of your removal requests.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
