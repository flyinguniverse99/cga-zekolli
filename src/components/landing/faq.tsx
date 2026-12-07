"use client";

import { useState } from 'react';
import { FaPlus, FaMinus } from 'react-icons/fa';

function FAQItem({ question, answer }: { question: string; answer: string }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-b border-gray-700/50 py-4">
            <button
                className="w-full flex justify-between items-center text-left"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="text-lg font-semibold text-white">{question}</span>
                {isOpen ? <FaMinus className="text-cyan-400" /> : <FaPlus className="text-cyan-400" />}
            </button>
            {isOpen && (
                <div className="mt-4 text-gray-400">
                    <p>{answer}</p>
                </div>
            )}
        </div>
    );
}

export function FAQ() {
    return (
        <div className="py-20 px-4 bg-gray-900">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-bold text-white">Frequently Asked Questions</h2>
                    <p className="mt-2 text-lg text-gray-400">Find answers to common questions about our service.</p>
                </div>
                <div className="max-w-3xl mx-auto">
                    <FAQItem
                        question="How does the AI legal assistant work?"
                        answer="Our AI legal assistant analyzes the review text and generates a professionally drafted takedown notice based on the relevant legal frameworks. This saves you time and ensures that your requests are as effective as possible."
                    />
                    <FAQItem
                        question="Is there a guarantee that my reviews will be removed?"
                        answer="While we cannot guarantee that every review will be removed, our AI-powered legal assistant and streamlined process significantly increase the likelihood of a successful removal."
                    />
                    <FAQItem
                        question="What if I need help?"
                        answer="We offer a range of support options, from basic email support to dedicated account managers. We're here to help you every step of the way."
                    />
                </div>
            </div>
        </div>
    );
}
