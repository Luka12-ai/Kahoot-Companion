# Kahoot Quiz Companion

A modern web application to find answers for any public Kahoot challenge. Review the correct answers, get AI-powered explanations, or practice for your quiz with an interactive replay mode.

## ✨ Features

- **Instant Answer Retrieval**: Paste any public Kahoot challenge URL to instantly fetch all questions and their correct answers.
- **Interactive Quiz Replay**: Simulate the real quiz experience with a practice mode. Test your knowledge, track your score, and prepare effectively.
- **AI-Powered Explanations**: Don't just know the answer—understand it. Get concise, AI-generated explanations for why an answer is correct, powered by the Google Gemini API.
- **Search & Filter**: Quickly find specific questions or answers within a large quiz using the built-in search functionality.
- **Export for Offline Study**: Download the complete list of questions and answers as a `.txt` file for easy access and offline review.
- **Sleek, Responsive UI**: A clean, modern interface that works beautifully on desktop, tablet, and mobile devices.
- **Light & Dark Modes**: Automatically adapts to your system's theme, with a manual toggle for your preferred viewing comfort.
- **Image Support**: Displays images associated with both questions and answers, just like in a real Kahoot game.

## 🛠️ How It Works

This application leverages the public, unauthenticated API that the Kahoot web client uses to load challenge data.

1.  **URL Parsing**: The app extracts the unique `challengeId` from the provided Kahoot URL.
2.  **API Fetching**: It constructs a request to the Kahoot REST API endpoint (`https://kahoot.it/rest/challenges/{challengeId}/answers`).
3.  **CORS Proxy**: To overcome browser cross-origin (CORS) restrictions, the API request is routed through the `allorigins.win` proxy, which fetches the data and forwards it back to the application.
4.  **Data Processing**: The returned JSON payload, containing all the quiz questions and choices, is parsed and normalized.
5.  **AI Enhancement**: When a user requests an explanation, the question and correct answer are sent to the **Google Gemini API** to generate a helpful and concise explanation.

## 🚀 Tech Stack

- **Frontend**: React, TypeScript
- **Styling**: Tailwind CSS
- **AI Integration**: Google Gemini API (`@google/genai`)
- **API Proxy**: [AllOrigins](https://allorigins.win/)

## 📋 How to Use

1.  Navigate to the deployed application URL.
2.  Find a public Kahoot challenge link. It will look something like this: `https://kahoot.it/challenge/01234567-abcd-efgh-ijkl-mnopqrstuvwx_123456789`.
3.  Paste the full URL into the input field.
4.  Click the **"Find Answers"** button.
5.  Once the results are loaded, you can:
    - Scroll through the list of questions and correct answers.
    - Use the search bar to filter the results.
    - Click **"Explain with AI"** on any card to get a detailed explanation.
    - Click **"Replay Quiz"** to start the interactive practice mode.
    - Click **"Save as .txt"** to download the answers for offline use.

---

_**Disclaimer**: This tool is intended for educational purposes, such as studying and verifying answers for practice quizzes. Please use it responsibly._
