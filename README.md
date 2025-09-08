# LOVEBOT - AI Relationship Counselor

A React-based chatbot that provides relationship advice using AI. The app uses **OpenAI client with Hugging Face router** to access the **GPT-OSS-120B model** for intelligent, empathetic responses.

## Features

- 🤖 **AI-Powered Responses**: Uses GPT-OSS-120B model via OpenAI client + Hugging Face router
- 🌍 **Multi-language Support**: English, Hindi, and Hinglish
- 💝 **Tone Selection**: Gentle, Romantic, and Funny response styles
- 📊 **Mood Tracking**: Sentiment analysis and mood visualization
- 🎨 **Modern UI**: Beautiful, responsive interface with Tailwind CSS
- 🔄 **Direct AI Processing**: User input is forwarded directly to AI without modification
- 📋 **Structured Output**: AI returns structured JSON responses for consistent parsing
- 🚀 **Reliable API**: Uses OpenAI client with Hugging Face router for better compatibility

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Google API (Required)

Create a `.env` file in the root directory:

```env
VITE_GOOGLE_API_KEY=your_google_api_key_here
```

**Get your API key from:** [Google AI Studio](https://makersuite.google.com/app/apikey)

**⚠️ Important:** This app requires a Google API key to function. No mock responses or fallbacks are available.

### 3. Run the Application

```bash
npm run dev
```

## API Configuration

The app **requires** a Hugging Face API token to function. Without it, the app will not work.

### Environment Variables

- `VITE_GOOGLE_API_KEY`: Your Google API key (required for app to function)
- **Model**: Uses `gemini-2.0-flash-exp` (fixed, not configurable)

### API Setup in App

1. Click the settings icon (⚙️) in the top-right corner
2. Enter your Hugging Face API token
3. Click "Save & Continue"
4. The app will now use GPT-OSS-120B via OpenAI client for responses

## How It Works

1. **User Input**: Users describe relationship situations in natural language
2. **Direct Forwarding**: Input is sent directly to GPT-OSS-120B via OpenAI client + Hugging Face router
3. **AI Processing**: Model analyzes the emotional context and generates structured JSON
4. **Response Parsing**: App parses the JSON and displays formatted responses
5. **Multi-language**: Responds in the user's preferred language
6. **Mood Tracking**: Analyzes sentiment and tracks emotional patterns

## Technical Implementation

The app uses Google's Generative AI API with the Gemini 2.0 Flash model:

```typescript
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

const result = await model.generateContent(prompt);
const response = await result.response;
const text = response.text();
```

This approach provides:

- **High Performance**: Gemini 2.0 Flash is optimized for speed and efficiency
- **Reliable Access**: Google's robust infrastructure
- **Consistent API**: Google's official Generative AI SDK
- **Advanced Capabilities**: Latest Gemini model with improved reasoning

## AI Response Structure

The AI returns structured JSON with this exact format:

```json
{
  "reason": "brief explanation of why someone might be upset",
  "reply": "main response message",
  "suggestions": {
    "gentle": "gentle response suggestion",
    "romantic": "romantic response suggestion",
    "funny": "funny response suggestion"
  }
}
```

## No Fallback System

- **No Mock Responses**: The app does not provide pre-written responses
- **API Required**: Hugging Face API token is mandatory for functionality
- **Direct Processing**: All user input goes directly to the AI model
- **Structured Output**: Consistent JSON format for reliable parsing

## Technologies Used

- **Frontend**: React 18 + TypeScript + Vite
- **AI Service**: OpenAI client + Hugging Face router
- **Model**: GPT-OSS-120B via Fireworks AI
- **Styling**: Tailwind CSS
- **Charts**: Chart.js
- **Icons**: Lucide React

## Development

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

## Note

⚠️ **Security Warning**: The current implementation uses Hugging Face API directly from the browser. In production, consider implementing a backend proxy to protect your API token.

⚠️ **No Fallbacks**: This app requires an active Hugging Face API token to function. Ensure your API token is valid and has sufficient credits.

⚠️ **Model**: The app uses the powerful GPT-OSS-120B model via OpenAI client + Hugging Face router for high-quality relationship counseling responses.
