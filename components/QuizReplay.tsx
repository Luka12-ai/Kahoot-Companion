import React, { useState, useMemo } from 'react';
import type { KahootQuestion } from '../types';
import { TriangleIcon } from './icons/quiz-shapes/TriangleIcon';
import { DiamondIcon } from './icons/quiz-shapes/DiamondIcon';
import { CircleIcon } from './icons/quiz-shapes/CircleIcon';
import { SquareIcon } from './icons/quiz-shapes/SquareIcon';
import { proxyImageUrl } from '../utils';

interface QuizReplayProps {
    questions: KahootQuestion[];
    onExit: () => void;
}

const choiceStyles = [
    { bg: 'bg-red-500 hover:bg-red-600', icon: <TriangleIcon key="triangle" className="h-8 w-8" /> },
    { bg: 'bg-blue-500 hover:bg-blue-600', icon: <DiamondIcon key="diamond" className="h-8 w-8" /> },
    { bg: 'bg-yellow-500 hover:bg-yellow-600', icon: <CircleIcon key="circle" className="h-7 w-7" /> },
    { bg: 'bg-green-500 hover:bg-green-600', icon: <SquareIcon key="square" className="h-7 w-7" /> },
];

export const QuizReplay: React.FC<QuizReplayProps> = ({ questions, onExit }) => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    const currentQuestion = useMemo(() => questions[currentQuestionIndex], [questions, currentQuestionIndex]);
    const progress = ((currentQuestionIndex) / questions.length) * 100;

    const handleAnswerSelect = (choiceIndex: number) => {
        if (isAnswered) return;

        setSelectedAnswer(choiceIndex);
        setIsAnswered(true);

        if (currentQuestion.choices[choiceIndex].correct) {
            setScore(prev => prev + 1);
        }
    };

    const handleNextQuestion = () => {
        setIsAnswered(false);
        setSelectedAnswer(null);
        setCurrentQuestionIndex(prev => prev + 1);
    };
    
    const handlePlayAgain = () => {
        setCurrentQuestionIndex(0);
        setScore(0);
        setSelectedAnswer(null);
        setIsAnswered(false);
    };

    const handleJumpToQuestion = (index: number) => {
        setCurrentQuestionIndex(index);
        setIsAnswered(false);
        setSelectedAnswer(null);
    };

    const questionImageUrl = useMemo(() => proxyImageUrl(currentQuestion?.media?.[0]?.url), [currentQuestion]);

    if (currentQuestionIndex >= questions.length) {
        const percentage = Math.round((score / questions.length) * 100);
        return (
            <div className="text-center bg-white/30 dark:bg-slate-800/20 backdrop-blur-lg border border-white/20 dark:border-slate-700/50 p-8 rounded-2xl shadow-2xl shadow-sky-500/10 dark:shadow-black/50 animate-fade-in-down">
                <h2 className="text-4xl font-extrabold text-gray-800 dark:text-gray-100 mb-2">Quiz Complete!</h2>
                <p className="text-5xl font-bold my-4 text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-emerald-400">
                    {percentage}%
                </p>
                <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
                    You scored <span className="font-bold text-sky-400">{score}</span> out of <span className="font-bold text-sky-400">{questions.length}</span> correct.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <button onClick={handlePlayAgain} className="px-6 py-3 bg-sky-500 text-white font-bold rounded-lg shadow-lg shadow-sky-500/30 hover:bg-sky-600 transform hover:-translate-y-0.5 transition-all">Play Again</button>
                    <button onClick={onExit} className="px-6 py-3 bg-white/50 dark:bg-slate-700/50 text-gray-700 dark:text-gray-200 font-semibold rounded-lg hover:bg-white/80 dark:hover:bg-slate-700/80 transition-all">View Answer Key</button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white/30 dark:bg-slate-800/20 backdrop-blur-lg border border-white/20 dark:border-slate-700/50 p-4 sm:p-6 rounded-2xl shadow-2xl shadow-sky-500/10 dark:shadow-black/50 animate-fade-in-down">
            {/* Header and Progress Bar */}
            <div className="mb-4">
                <div className="flex justify-between items-center mb-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                     <div className="flex items-center gap-1">
                        <label htmlFor="question-jump" className="sr-only">Jump to Question</label>
                        <select
                            id="question-jump"
                            value={currentQuestionIndex}
                            onChange={(e) => handleJumpToQuestion(Number(e.target.value))}
                            className="bg-white/50 dark:bg-slate-700/50 border border-slate-300/50 dark:border-slate-600/50 rounded-md py-1 px-2 text-sm font-bold focus:ring-2 focus:ring-sky-500 focus:outline-none"
                            aria-label="Jump to a specific question"
                        >
                            {questions.map((_, index) => (
                                <option key={index} value={index}>
                                    Question {index + 1}
                                </option>
                            ))}
                        </select>
                        <span className="font-bold text-gray-500 dark:text-gray-400">/ {questions.length}</span>
                    </div>
                     <button
                        onClick={onExit}
                        className="px-3 py-1 text-xs font-semibold text-gray-600 bg-white/50 dark:bg-slate-700/50 rounded-full hover:bg-white/80 dark:hover:bg-slate-700/80 transition-colors"
                        aria-label="Exit quiz"
                    >
                        Exit
                    </button>
                    <p className="font-bold">Score: {score}</p>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                    <div className="bg-gradient-to-r from-sky-400 to-emerald-400 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
                </div>
            </div>
            
            {/* Question */}
            <div className="text-center my-6 sm:my-8 min-h-[8rem] flex flex-col justify-center items-center">
                 {questionImageUrl && (
                    <img src={questionImageUrl} alt="Question" className="max-h-60 mx-auto rounded-lg mb-4 bg-slate-100/50 dark:bg-slate-900/50 p-2 border border-white/20 dark:border-slate-700/50"/>
                 )}
                 <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100 break-words break-all" dangerouslySetInnerHTML={{ __html: currentQuestion.title }} />
            </div>

            {/* Choices */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {currentQuestion.choices.map((choice, index) => {
                    const isCorrect = choice.correct;
                    const isSelected = selectedAnswer === index;
                    let buttonClass = `p-4 text-white font-bold rounded-lg shadow-lg transform transition-all duration-300 flex items-start text-left text-lg ${choiceStyles[index % 4].bg}`;
                    
                    if (isAnswered) {
                        if (isCorrect) {
                            buttonClass += ' ring-4 ring-offset-2 dark:ring-offset-slate-950 ring-green-400 scale-105 z-10';
                        } else if (isSelected) {
                             buttonClass += ' ring-4 ring-offset-2 dark:ring-offset-slate-950 ring-red-500 opacity-50 scale-95';
                        } else {
                            buttonClass += ' opacity-40 scale-95';
                        }
                    } else {
                        buttonClass += ' hover:scale-105 hover:shadow-2xl';
                    }
                    
                    const choiceImageUrl = proxyImageUrl(choice.media?.[0]?.url);

                    return (
                        <button key={index} onClick={() => handleAnswerSelect(index)} disabled={isAnswered} className={buttonClass}>
                           <div className="flex-shrink-0 bg-black/20 p-3 rounded-md mr-4 flex items-center justify-center h-12 w-12">{choiceStyles[index % 4].icon}</div>
                           <div className="flex-grow min-w-0">
                             {choiceImageUrl && <img src={choiceImageUrl} alt="Answer" className="h-20 w-full object-contain rounded-md mb-2 bg-white/80 p-1" />}
                             <span className="break-words whitespace-normal" dangerouslySetInnerHTML={{ __html: choice.answer }}/>
                           </div>
                        </button>
                    );
                })}
            </div>

            {isAnswered && (
                <div className="text-center mt-8 animate-fade-in-up">
                    <button onClick={handleNextQuestion} className="px-10 py-3 bg-slate-800 dark:bg-slate-700 text-white font-bold rounded-lg shadow-lg hover:bg-slate-700 dark:hover:bg-slate-600 transition-all transform hover:-translate-y-0.5">
                        {currentQuestionIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                    </button>
                </div>
            )}
        </div>
    );
};