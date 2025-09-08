import { GoogleGenerativeAI } from '@google/generative-ai';
import { Tone, Language, AIResponse } from '../types';

export interface StoredAIResponse {
  id: string;
  timestamp: string;
  userMessage: string;
  tone: Tone;
  language: Language;
  aiResponse: AIResponse;
  rawResponse: string;
}

export class AIService {
  private genAI: GoogleGenerativeAI;
  private model: string;
  private storageKey = 'ai_responses_data';

  constructor() {
    const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
    this.model = "gemini-2.0-flash-exp";
    
    if (!apiKey || apiKey === 'your_google_api_key_here') {
      throw new Error('Google API key not configured');
    }
    
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async generateResponse(userMessage: string, tone: Tone, language: Language): Promise<AIResponse> {
    try {
      console.log('Generating response for:', { userMessage, tone, language, model: this.model });
      
      const prompt = `You are a JSON-only response bot. Analyze this relationship situation and provide a structured response in STRICT JSON format.

USER SITUATION: "${userMessage}"

REQUIREMENTS:
- Tone: ${tone}
- Language: ${language}
- Response Format: ONLY valid JSON, no other text
- Reason: Provide a detailed, descriptive explanation of why someone might be upset or what's happening in this situation

RETURN THIS EXACT JSON STRUCTURE:
{
  "reason": "Provide a detailed, descriptive explanation of the underlying emotions, context, and potential reasons why someone might be upset or what's happening in this relationship situation. Be specific about the emotional dynamics, communication patterns, or behavioral cues that suggest what might be going on.",
  "reply": "main response message",
  "suggestions": {
    "gentle": "gentle response suggestion",
    "romantic": "romantic response suggestion",
    "funny": "funny response suggestion"
  }
}

CRITICAL JSON RULES:
- Use ONLY double quotes for all strings
- Escape any quotes within strings with backslash
- NO trailing commas
- NO line breaks within string values
- Ensure ALL strings are properly closed
- Return ONLY the JSON object, NO additional text, NO explanations
- The reason field must be descriptive and detailed
- If you cannot parse the user input, still return valid JSON with a generic reason

RESPOND WITH ONLY THE JSON OBJECT. NO OTHER TEXT.`;

      console.log('Sending prompt to model:', prompt);

      const model = this.genAI.getGenerativeModel({ 
        model: this.model,
        generationConfig: {
          temperature: 0.1, // Lower temperature for more consistent JSON
          maxOutputTokens: 500,
        }
      });

      const fullPrompt = `You are a JSON-only response bot. You MUST respond with ONLY valid JSON. Never include explanations, apologies, or any text outside the JSON object. Always return properly formatted JSON with descriptive content.

${prompt}`;

      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const aiText = response.text().trim();

      console.log('Full chat completion response:', result);
      console.log('Response object:', response);
      console.log('AI text content:', aiText);

      console.log('AI response received:', aiText);
      console.log('AI response length:', aiText.length);
      
      if (!aiText) {
        console.error('Empty response details:', {
          choicesLength: response.candidates?.length,
          firstChoice: response.candidates?.[0],
          message: response.candidates?.[0]?.content,
          content: response.candidates?.[0]?.content?.parts?.[0]?.text
        });
        throw new Error('No response content received from AI model. Please check your API token and model configuration.');
      }

      // Parse JSON response
      let parsedResponse: AIResponse;
      try {
        parsedResponse = this.cleanAndParseJSON(aiText) || {
          reason: 'I\'m analyzing your situation to understand what might be happening.',
          reply: aiText || 'I understand your concern. Let me help you with this.',
          suggestions: {
            gentle: 'I\'m here to listen and help you through this.',
            romantic: 'Your feelings matter to me. Let\'s work through this together.',
            funny: 'Let\'s find a way to lighten the mood and work through this!'
          }
        };
        console.log('Parsed response:', parsedResponse);
      } catch (parseError) {
        console.error('All JSON parsing methods failed:', parseError);
        console.error('Failed to parse text:', aiText);
        
        // Final fallback response
        parsedResponse = {
          reason: 'I\'m analyzing your situation to understand what might be happening.',
          reply: aiText || 'I understand your concern. Let me help you with this.',
          suggestions: {
            gentle: 'I\'m here to listen and help you through this.',
            romantic: 'Your feelings matter to me. Let\'s work through this together.',
            funny: 'Let\'s find a way to lighten the mood and work through this!'
          }
        };
      }

      // Store the response data in JSON file (localStorage)
      this.storeAIResponse(userMessage, tone, language, parsedResponse, aiText);

      return parsedResponse;

    } catch (error) {
      console.error('AIService error:', error);
      
      // Check if it's a model availability issue
      if (error instanceof Error) {
        if (error.message.includes('model') || error.message.includes('unavailable')) {
          throw new Error('The AI model is currently unavailable. Please try again later or check your API configuration.');
        }
        if (error.message.includes('authentication') || error.message.includes('token')) {
          throw new Error('API token authentication failed. Please check your Google API key.');
        }
        if (error.message.includes('rate limit') || error.message.includes('quota')) {
          throw new Error('API rate limit exceeded. Please try again later.');
        }
      }
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      throw new Error(`AI service error: ${errorMessage}`);
    }
  }

  // Helper method to clean and fix malformed JSON
  private cleanAndParseJSON(text: string): AIResponse | null {
    try {
      // First, try to parse as-is
      return JSON.parse(text);
    } catch (error) {
      console.log('Initial JSON parse failed, attempting to clean...');
      
      // Remove any text before the first {
      let cleanedText = text.substring(text.indexOf('{'));
      
      // Remove any text after the last }
      cleanedText = cleanedText.substring(0, cleanedText.lastIndexOf('}') + 1);
      
      // Fix common JSON issues
      cleanedText = cleanedText
        // Fix unterminated strings by adding quotes
        .replace(/"([^"]*)$/gm, '"$1"')
        // Fix missing quotes around property names
        .replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":')
        // Fix single quotes to double quotes
        .replace(/'/g, '"')
        // Fix trailing commas
        .replace(/,(\s*[}\]])/g, '$1')
        // Fix missing quotes around string values
        .replace(/:\s*([^"][^,}\]]*[^"\s,}\]])/g, ': "$1"')
        // Fix newlines in strings
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r')
        .replace(/\t/g, '\\t');
      
      console.log('Cleaned JSON text:', cleanedText);
      
      try {
        return JSON.parse(cleanedText);
      } catch (secondError) {
        console.log('Cleaned JSON still failed, trying manual extraction...');
        
        // Manual extraction as last resort
        return this.extractJSONManually(text);
      }
    }
  }

  // Manual JSON extraction as fallback
  private extractJSONManually(text: string): AIResponse {
    console.log('Attempting manual JSON extraction...');
    
    const reasonMatch = text.match(/"reason"\s*:\s*"([^"]*)"/);
    const replyMatch = text.match(/"reply"\s*:\s*"([^"]*)"/);
    const gentleMatch = text.match(/"gentle"\s*:\s*"([^"]*)"/);
    const romanticMatch = text.match(/"romantic"\s*:\s*"([^"]*)"/);
    const funnyMatch = text.match(/"funny"\s*:\s*"([^"]*)"/);
    
    return {
      reason: reasonMatch ? reasonMatch[1] : 'I\'m analyzing your situation to understand what might be happening.',
      reply: replyMatch ? replyMatch[1] : 'I understand your concern. Let me help you with this.',
      suggestions: {
        gentle: gentleMatch ? gentleMatch[1] : 'I\'m here to listen and help you through this.',
        romantic: romanticMatch ? romanticMatch[1] : 'Your feelings matter to me. Let\'s work through this together.',
        funny: funnyMatch ? funnyMatch[1] : 'Let\'s find a way to lighten the mood and work through this!'
      }
    };
  }

  private storeAIResponse(
    userMessage: string, 
    tone: Tone, 
    language: Language, 
    aiResponse: AIResponse, 
    rawResponse: string
  ) {
    try {
      const storedData: StoredAIResponse = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        userMessage,
        tone,
        language,
        aiResponse,
        rawResponse
      };

      // Get existing data
      const existingData = localStorage.getItem(this.storageKey);
      const allResponses: StoredAIResponse[] = existingData ? JSON.parse(existingData) : [];

      // Add new response
      allResponses.push(storedData);

      // Keep only last 50 responses to prevent storage overflow
      if (allResponses.length > 50) {
        allResponses.splice(0, allResponses.length - 50);
      }

      // Store updated data
      localStorage.setItem(this.storageKey, JSON.stringify(allResponses, null, 2));
      
      console.log('AI response stored in JSON file:', storedData);
    } catch (error) {
      console.error('Error storing AI response:', error);
    }
  }

  // Method to get stored AI responses
  getStoredResponses(): StoredAIResponse[] {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading stored AI responses:', error);
      return [];
    }
  }

  // Method to get the latest response
  getLatestResponse(): StoredAIResponse | null {
    const responses = this.getStoredResponses();
    return responses.length > 0 ? responses[responses.length - 1] : null;
  }

  // Method to clear stored responses
  clearStoredResponses() {
    localStorage.removeItem(this.storageKey);
    console.log('Stored AI responses cleared');
  }

  // Method to test API connection
  async testConnection(): Promise<boolean> {
    try {
      console.log('Testing API connection with model:', this.model);
      
      const model = this.genAI.getGenerativeModel({ 
        model: this.model,
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 50,
        }
      });
      const result = await model.generateContent("What is the capital of France?");
      const response = await result.response;
      const testText = response.text().trim();
      
      console.log('Test response:', testText);
      
      return !!testText;
    } catch (error) {
      console.error('API connection test failed:', error);
      return false;
    }
  }
}