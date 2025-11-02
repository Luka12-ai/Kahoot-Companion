import React, { useState, useCallback, useEffect, useMemo } from 'react';
import type { KahootQuestion } from './types';
import { QuestionCard } from './components/QuestionCard';
import { SearchIcon } from './components/icons/SearchIcon';
import { TrashIcon } from './components/icons/TrashIcon';
import { ThemeToggle } from './components/ThemeToggle';
import { QuizReplay } from './components/QuizReplay';
import { PlayIcon } from './components/icons/PlayIcon';
import { DownloadIcon } from './components/icons/DownloadIcon';

type Theme = 'light' | 'dark';

const LoadingDots: React.FC = () => (
    <div className="flex justify-center items-center gap-3 text-lg font-medium text-gray-500 dark:text-gray-400">
        <span className="sr-only">Loading...</span>
        <div className="h-2.5 w-2.5 bg-sky-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="h-2.5 w-2.5 bg-sky-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="h-2.5 w-2.5 bg-sky-400 rounded-full animate-bounce"></div>
        <span className="ml-2">Finding answers, please wait...</span>
    </div>
);


const App: React.FC = () => {
    const [challengeUrl, setChallengeUrl] = useState<string>('');
    const [results, setResults] = useState<KahootQuestion[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [theme, setTheme] = useState<Theme>('light');
    const [isReplaying, setIsReplaying] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as Theme | null;
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
        setTheme(initialTheme);
    }, []);

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [theme]);

    const handleFindAnswers = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        setResults([]);
        setIsReplaying(false);

        if (!challengeUrl.trim()) {
            setError("Please paste the Kahoot challenge link.");
            setIsLoading(false);
            return;
        }

        try {
            const urlPattern = /kahoot\.it\/challenge\/([a-f0-9-]+_\d+)/;
            const match = challengeUrl.match(urlPattern);

            if (!match || !match[1]) {
                 throw new Error("Invalid Kahoot challenge link format.");
            }
            
            const challengeId = match[1];
            const kahootApiUrl = `https://kahoot.it/rest/challenges/${challengeId}/answers`;
            const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(kahootApiUrl)}`;
            
            const response = await fetch(proxyUrl);

            if (!response.ok) {
                if(response.status === 404) {
                    throw new Error(`Could not find this challenge. It might be private, expired, or the link may be incorrect.`);
                }
                throw new Error(`Failed to fetch answers. Server responded with status: ${response.status}`);
            }

            const parsedJson: any = await response.json();
            
            let questionsArray: any[];

            if (parsedJson && typeof parsedJson === 'object' && Array.isArray(parsedJson.answers)) {
                questionsArray = parsedJson.answers;
            } else if (Array.isArray(parsedJson)) {
                questionsArray = parsedJson;
            } else {
                throw new Error("Invalid API response format. Could not find answers.");
            }

            if (questionsArray.length === 0) {
              throw new Error("No questions found in the response. The challenge might be empty.");
            }

            const extractedQuestions: KahootQuestion[] = questionsArray.map((item, index) => {
                if (!item.question || !Array.isArray(item.question.choices)) {
                    throw new Error(`Invalid data structure for question at index ${index}.`);
                }
                
                // Create a mutable copy to avoid modifying the original data
                const question: KahootQuestion = { ...item.question };
                const qAsAny = question as any;

                // Normalize question image: API provides `image` (string), but components expect `media` (array of objects)
                if (qAsAny.image && (!question.media || question.media.length === 0)) {
                    question.media = [{ url: qAsAny.image }];
                }
                
                // Normalize choice images (speculative, as this quiz may not have them)
                if (question.choices) {
                    question.choices = question.choices.map(choice => {
                        const newChoice = { ...choice };
                        const choiceAsAny = newChoice as any;
                        if (choiceAsAny.image && (!newChoice.media || newChoice.media.length === 0)) {
                            // The image property could be a string URL or an object with a URL property
                            const imageUrl = typeof choiceAsAny.image === 'string' ? choiceAsAny.image : choiceAsAny.image?.url;
                            if (imageUrl) {
                                newChoice.media = [{ url: imageUrl }];
                            }
                        }
                        return newChoice;
                    });
                }
                
                return question;
            });
            
            setResults(extractedQuestions);
        } catch (e) {
            if (e instanceof Error) {
                setError(e.message);
            } else {
                setError("An unknown error occurred while finding answers.");
            }
        } finally {
            setIsLoading(false);
        }
    }, [challengeUrl]);

    const handleClear = () => {
        setChallengeUrl('');
        setResults([]);
        setError(null);
        setIsLoading(false);
        setIsReplaying(false);
        setSearchQuery('');
    };

    const toggleTheme = () => {
        setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
    };
    
    const handleDownloadTxt = () => {
        if (results.length === 0) return;

        const stripHtml = (html: string) => html.replace(/<[^>]*>?/gm, '');

        const fileContent = results.map((item, index) => {
            const question = item;
            const correctChoice = question.choices.find(c => c.correct);
            const title = stripHtml(question.title);
            const answer = correctChoice ? stripHtml(correctChoice.answer) : 'N/A';
            return `Question ${index + 1}: ${title}\nAnswer: ${answer}\n\n--------------------------------\n\n`;
        }).join('');

        const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'kahoot-answers.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredResults = useMemo(() => {
        if (!searchQuery) return results;

        const stripHtml = (html: string) => html.replace(/<[^>]*>?/gm, '');
        const searchTerm = searchQuery.toLowerCase();
        
        return results.filter(q => {
            const correctChoice = q.choices.find(c => c.correct);
            const titleMatch = stripHtml(q.title).toLowerCase().includes(searchTerm);
            const answerMatch = correctChoice ? stripHtml(correctChoice.answer).toLowerCase().includes(searchTerm) : false;
            return titleMatch || answerMatch;
        });
    }, [results, searchQuery]);
    
    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8 font-sans">
            <div className="max-w-3xl mx-auto">
                 <header className="relative flex flex-col items-center justify-center text-center mb-10 animate-fade-in-down">
                    <div className="absolute top-0 right-0 sm:-right-16">
                      <ThemeToggle theme={theme} onToggle={toggleTheme} />
                    </div>
                    <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-emerald-400">
                        Kahoot Companion
                    </h1>
                    <p className="text-lg text-gray-500 dark:text-gray-400 mt-3 max-w-2xl">
                        Paste a Kahoot challenge link to instantly find answers and ace your quiz.
                    </p>
                </header>
                
                <main>
                    {!isReplaying && (
                         <div className="bg-white/30 dark:bg-slate-800/20 backdrop-blur-lg border border-white/20 dark:border-slate-700/50 rounded-2xl p-6 shadow-2xl shadow-sky-500/10 dark:shadow-black/50 animate-fade-in-down">
                            <label htmlFor="url-input" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Kahoot Challenge Link
                            </label>
                            <input
                                id="url-input"
                                type="url"
                                value={challengeUrl}
                                onChange={(e) => setChallengeUrl(e.target.value)}
                                placeholder='https://kahoot.it/challenge/...'
                                className="w-full p-4 bg-slate-100/50 dark:bg-slate-900/50 text-gray-800 dark:text-gray-200 border border-gray-300/50 dark:border-slate-700/50 rounded-lg focus:ring-2 focus:ring-sky-500/80 focus:border-sky-500/80 transition-all duration-300 text-base placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                disabled={isLoading}
                                onKeyDown={(e) => e.key === 'Enter' && handleFindAnswers()}
                            />
                            <div className="flex flex-col sm:flex-row gap-4 mt-5">
                                <button
                                    onClick={handleFindAnswers}
                                    disabled={isLoading || !challengeUrl}
                                    className="w-full sm:w-auto flex-grow flex items-center justify-center gap-2.5 px-6 py-3 bg-sky-500 text-white font-bold rounded-lg shadow-lg shadow-sky-500/30 hover:bg-sky-600 hover:shadow-xl hover:shadow-sky-500/40 transform hover:-translate-y-0.5 disabled:bg-slate-600/70 disabled:shadow-none disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-sky-500/50"
                                >
                                    <SearchIcon className="h-5 w-5"/>
                                    {isLoading ? 'Searching...' : 'Find Answers'}
                                </button>
                                <button
                                    onClick={handleClear}
                                    disabled={isLoading || (!challengeUrl && results.length === 0)}
                                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-white/50 dark:bg-slate-700/50 text-gray-700 dark:text-gray-200 font-semibold rounded-lg hover:bg-white/80 dark:hover:bg-slate-700/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 dark:focus:ring-offset-slate-900"
                                >
                                    <TrashIcon className="h-5 w-5"/>
                                    Clear
                                </button>
                            </div>
                        </div>
                    )}
                    
                    <div className="mt-12">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 rounded-lg text-center" role="alert">
                                <strong className="font-bold">Error: </strong>
                                <span className="block sm:inline ml-1">{error}</span>
                            </div>
                        )}
                        
                        {isLoading && <LoadingDots />}
                        
                        {!isLoading && results.length > 0 && isReplaying && (
                             <QuizReplay questions={results} onExit={() => setIsReplaying(false)} />
                        )}

                        {!isLoading && results.length > 0 && !isReplaying && (
                             <div className="space-y-4">
                                <div className="text-center mb-8 animate-fade-in-down">
                                    <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Found {results.length} Answers</h2>
                                    <p className="text-gray-500 dark:text-gray-400 mt-1">Review the answers below or start a practice quiz.</p>
                                    <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                                        <button
                                            onClick={() => setIsReplaying(true)}
                                            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-emerald-500 text-white font-bold rounded-lg shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 hover:shadow-xl hover:shadow-emerald-500/40 transform hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-emerald-500/50"
                                        >
                                            <PlayIcon className="h-5 w-5"/>
                                            Replay Quiz
                                        </button>
                                         <button
                                            onClick={handleDownloadTxt}
                                            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-sky-500 text-white font-bold rounded-lg shadow-lg shadow-sky-500/30 hover:bg-sky-600 hover:shadow-xl hover:shadow-sky-500/40 transform hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-sky-500/50"
                                        >
                                            <DownloadIcon className="h-5 w-5"/>
                                            Save as .txt
                                        </button>
                                    </div>
                                </div>
                                <div className="sticky top-4 z-20 will-animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <SearchIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                                        </div>
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder={`Search through ${results.length} questions...`}
                                            className="w-full p-4 pl-12 bg-white/50 dark:bg-slate-800/50 backdrop-blur-lg text-gray-800 dark:text-gray-200 border border-gray-300/50 dark:border-slate-700/50 rounded-lg focus:ring-2 focus:ring-sky-500/80 focus:border-sky-500/80 transition-all duration-300 text-base placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                        />
                                    </div>
                                </div>
                                {filteredResults.length > 0 ? (
                                    filteredResults.map((question, index) => (
                                        <QuestionCard 
                                            key={results.findIndex(r => r.title === question.title)}
                                            index={results.findIndex(r => r.title === question.title)}
                                            question={question}
                                            style={{ animationDelay: `${index * 100}ms` }}
                                        />
                                    ))
                                ) : (
                                    <div className="text-center py-10 text-gray-500 dark:text-gray-400 will-animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                                        <p className="text-xl font-semibold">No Results Found</p>
                                        <p>Your search for "{searchQuery}" did not match any questions or answers.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {!isLoading && results.length === 0 && !error && !challengeUrl && !isReplaying && (
                            <div className="text-center text-gray-500/80 dark:text-gray-400/80 mt-16 animate-fade-in-down">
                                <p className="text-2xl font-semibold">Ready to Begin?</p>
                                <p>Paste a link above and your results will appear here.</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;
