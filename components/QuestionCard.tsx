import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import type { KahootQuestion, KahootChoice } from '../types';
import { CheckIcon } from './icons/CheckIcon';
import { proxyImageUrl } from '../utils';
import { SparklesIcon } from './icons/SparklesIcon';

interface QuestionCardProps extends React.HTMLAttributes<HTMLDivElement> {
    index: number;
    question: KahootQuestion;
}

const AIExplanation: React.FC<{ question: KahootQuestion; correctChoice: KahootChoice }> = ({ question, correctChoice }) => {
    const [explanation, setExplanation] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isExpanded, setIsExpanded] = useState<boolean>(false);

    const handleExplain = async () => {
        if (explanation) {
            setIsExpanded(!isExpanded);
            return;
        }

        setIsLoading(true);
        setError(null);
        setIsExpanded(true);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
            const prompt = `Provide the explanation in Croatian. Explain why the following answer is correct for the given question. The question and answer may contain HTML tags, which you should interpret. Keep the explanation concise (2-3 sentences) and easy to understand.\n\nQuestion: ${question.title}\nCorrect Answer: ${correctChoice.answer}`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            setExplanation(response.text);
        } catch (e) {
            setError('Could not generate explanation. Please try again.');
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };
    
    const formatExplanation = (text: string) => {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br />');
    };

    return (
        <div className="mt-4">
            <button
                onClick={handleExplain}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-sky-700 dark:text-sky-300 bg-sky-100/50 dark:bg-sky-900/30 rounded-full hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-wait"
            >
                <SparklesIcon className="h-4 w-4" />
                {isLoading ? 'Thinking...' : (explanation ? (isExpanded ? 'Hide Explanation' : 'Show Explanation') : 'Explain with AI')}
            </button>
            {isExpanded && (
                <div className="mt-3 p-4 bg-slate-100/50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700/50 animate-fade-in-up" style={{ animationDuration: '0.3s' }}>
                    {error && <p className="text-red-500 dark:text-red-400">{error}</p>}
                    {explanation && <p className="text-gray-700 dark:text-gray-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatExplanation(explanation) }} />}
                </div>
            )}
        </div>
    );
};


export const QuestionCard: React.FC<QuestionCardProps> = ({ index, question, ...props }) => {
    const { title, choices, media } = question;
    const correctChoice = choices.find(choice => choice.correct);

    if (!correctChoice) {
        return null;
    }

    const questionImageUrl = proxyImageUrl(media?.[0]?.url);
    const answerImageUrl = proxyImageUrl(correctChoice.media?.[0]?.url);

    return (
        <div 
            className="bg-white/30 dark:bg-slate-800/20 backdrop-blur-lg border border-white/20 dark:border-slate-700/50 rounded-xl shadow-lg shadow-sky-500/5 dark:shadow-black/20 p-5 transition-all duration-300 hover:border-sky-300/50 dark:hover:border-sky-500/50 will-animate-fade-in-up"
            {...props}
        >
            <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="flex-shrink-0 h-10 w-10 bg-sky-400/20 text-sky-600 dark:text-sky-300 rounded-full flex items-center justify-center font-bold text-lg ring-4 ring-white/50 dark:ring-slate-900/50">
                    {index + 1}
                </div>
                <div className="flex-grow min-w-0">
                    {questionImageUrl && (
                        <div className="mb-4 overflow-hidden rounded-lg border border-white/20 dark:border-slate-700/50">
                            <img 
                                src={questionImageUrl}
                                alt="Question visual"
                                className="w-full h-auto max-h-60 object-contain"
                            />
                        </div>
                    )}
                    <h3 
                        className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 leading-snug"
                        dangerouslySetInnerHTML={{ __html: title }}
                    />
                    <div className="flex items-start gap-4 bg-teal-500/10 border-l-4 border-teal-400 rounded-r-md p-4">
                        <CheckIcon className="h-7 w-7 text-teal-400 flex-shrink-0 mt-0.5" />
                        <div className="flex-grow">
                             <p 
                                className="text-teal-800 dark:text-teal-200 font-semibold text-base"
                                dangerouslySetInnerHTML={{ __html: correctChoice.answer }}
                            />
                            {answerImageUrl && (
                                <div className="mt-3 overflow-hidden rounded-md border border-teal-500/20">
                                    <img 
                                        src={answerImageUrl}
                                        alt="Correct answer visual"
                                        className="max-h-32 w-auto object-contain"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                    <AIExplanation question={question} correctChoice={correctChoice} />
                </div>
            </div>
        </div>
    );
};