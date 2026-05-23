/**
 * AI Service - Handles all AI interactions via Google Gemini or OpenAI.
 * Provides two main tasks:
 *   1. extractStructuredData: Raw text → structured JSON travel details
 *   2. generateItinerary: Structured JSON → day-by-day itinerary plan
 */

// ---------------------------------------------------------------------------
// AI Provider Setup
// ---------------------------------------------------------------------------

let aiProvider = null;
let geminiModel = null;
let openaiClient = null;

const initAI = () => {
  if (process.env.GEMINI_API_KEY) {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });
    aiProvider = 'gemini';
    console.log('🤖 AI Provider: Google Gemini');
  } else if (process.env.OPENAI_API_KEY) {
    const OpenAI = require('openai');
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    aiProvider = 'openai';
    console.log('🤖 AI Provider: OpenAI');
  } else {
    console.warn('⚠️  No AI API key found. AI features will return mock data.');
    aiProvider = 'mock';
  }
};

// Initialize on first import
initAI();

// ---------------------------------------------------------------------------
// Core AI call function with retry logic
// ---------------------------------------------------------------------------

/**
 * Call the configured AI provider with a prompt.
 * Retries up to maxRetries times on failure.
 */
const callAI = async (prompt, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      if (aiProvider === 'gemini') {
        const result = await geminiModel.generateContent(prompt);
        return result.response.text();
      } else if (aiProvider === 'openai') {
        const completion = await openaiClient.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          max_tokens: 4000,
        });
        return completion.choices[0].message.content;
      } else {
        // Mock provider — return generic structured response for dev/testing
        return getMockResponse(prompt);
      }
    } catch (error) {
      const errMsg = error.message || '';

      // If quota is fully exhausted (limit: 0), retrying won't help — fail fast
      if (errMsg.includes('limit: 0')) {
        throw new Error(
          'Gemini API free tier quota exhausted. Please generate a new API key at aistudio.google.com or wait until tomorrow for quota reset.'
        );
      }

      console.error(`AI call attempt ${attempt} failed:`, errMsg);

      if (attempt === maxRetries) {
        throw new Error(`AI service unavailable after ${maxRetries} attempts: ${errMsg}`);
      }

      // Parse retry delay from API response if available (e.g. "Please retry in 8s")
      const retryMatch = errMsg.match(/retry in (\d+(?:\.\d+)?)s/i);
      const retryDelay = retryMatch
        ? Math.ceil(parseFloat(retryMatch[1])) * 1000 + 500 // add 500ms buffer
        : 1000 * attempt * 2; // fallback: 2s, 4s exponential

      console.log(`⏳ Waiting ${retryDelay / 1000}s before retry ${attempt + 1}...`);
      await new Promise((r) => setTimeout(r, retryDelay));
    }
  }
};

// ---------------------------------------------------------------------------
// Safe JSON parser — extracts JSON from AI response text
// ---------------------------------------------------------------------------

const parseJSON = (text) => {
  try {
    // Try direct parse first
    return JSON.parse(text);
  } catch {
    // Extract JSON from markdown code blocks
    const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match) {
      try {
        return JSON.parse(match[1].trim());
      } catch {
        // continue
      }
    }
    // Try to find JSON object/array in the text
    const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {
        // continue
      }
    }
    console.warn('⚠️  Failed to parse AI JSON response, using fallback');
    return null;
  }
};

// ---------------------------------------------------------------------------
// Task 1: Extract structured travel data from raw OCR text
// ---------------------------------------------------------------------------

const STRUCTURED_DATA_FALLBACK = {
  travelerName: 'Unknown Traveler',
  destinations: [],
  flights: [],
  hotels: [],
  travelDates: { start: '', end: '' },
  transportation: [],
  importantNotes: ['No documents were uploaded or text extraction failed.'],
};

/**
 * Takes raw extracted text and converts it into structured travel JSON.
 * @param {string} rawText - Raw text from OCR
 * @returns {Promise<Object>} - Structured travel data
 */
const extractStructuredData = async (rawText) => {
  if (!rawText || rawText.trim().length < 10) {
    return STRUCTURED_DATA_FALLBACK;
  }

  const prompt = `
You are a travel document parser. Analyze the following raw text extracted from travel booking documents (flight tickets, hotel reservations, train tickets, etc.) and extract structured travel information.

Return ONLY valid JSON — no markdown, no explanation, no extra text. Just the JSON object.

Use this exact structure:
{
  "travelerName": "full name of the traveler or empty string",
  "destinations": ["list of destination city/country names"],
  "flights": [
    {
      "flightNumber": "",
      "airline": "",
      "from": "departure city",
      "to": "arrival city",
      "departureDate": "YYYY-MM-DD or readable date",
      "departureTime": "",
      "arrivalDate": "",
      "arrivalTime": "",
      "bookingRef": "",
      "class": ""
    }
  ],
  "hotels": [
    {
      "name": "hotel name",
      "city": "",
      "checkIn": "YYYY-MM-DD or readable date",
      "checkOut": "",
      "bookingRef": "",
      "roomType": ""
    }
  ],
  "travelDates": {
    "start": "first travel date",
    "end": "last travel date"
  },
  "transportation": [
    {
      "type": "train/bus/taxi/etc",
      "from": "",
      "to": "",
      "date": "",
      "bookingRef": ""
    }
  ],
  "importantNotes": ["any important notes, visa requirements, booking references, special instructions"]
}

RAW DOCUMENT TEXT:
${rawText.substring(0, 8000)}

Return ONLY the JSON object now:
`;

  try {
    const response = await callAI(prompt);
    const parsed = parseJSON(response);
    if (!parsed) return STRUCTURED_DATA_FALLBACK;

    // Merge with fallback to ensure all keys exist
    return { ...STRUCTURED_DATA_FALLBACK, ...parsed };
  } catch (error) {
    console.error('Structured data extraction failed:', error.message);
    return STRUCTURED_DATA_FALLBACK;
  }
};

// ---------------------------------------------------------------------------
// Task 2: Generate day-by-day itinerary from structured data
// ---------------------------------------------------------------------------

/**
 * Generates a detailed, day-by-day travel itinerary using structured travel data.
 * @param {Object} structuredData - Structured travel JSON
 * @returns {Promise<Object>} - Generated itinerary with days, tips, packing list, etc.
 */
const generateItinerary = async (structuredData) => {
  const destinations = structuredData.destinations?.join(', ') || 'your destination';
  const travelerName = structuredData.travelerName || 'Traveler';
  const travelDates = structuredData.travelDates || {};
  const flights = structuredData.flights || [];
  const hotels = structuredData.hotels || [];

  const prompt = `
You are a world-class travel concierge creating a premium, personalized travel itinerary.

Traveler: ${travelerName}
Destinations: ${destinations}
Travel Period: ${travelDates.start || 'unknown'} to ${travelDates.end || 'unknown'}
Flights: ${JSON.stringify(flights)}
Hotels: ${JSON.stringify(hotels)}

Create a comprehensive, engaging travel itinerary. Return ONLY valid JSON — no markdown, no explanation.

Use this exact structure:
{
  "title": "Trip title (e.g., 'Epic 7-Day Paris Adventure')",
  "summary": "2-3 sentence exciting trip overview",
  "totalDays": number,
  "primaryDestination": "main city/country",
  "days": [
    {
      "day": 1,
      "date": "date string if known",
      "title": "Day theme (e.g., 'Arrival & City Orientation')",
      "morning": {
        "activity": "activity description",
        "tips": "practical tip",
        "duration": "estimated time"
      },
      "afternoon": {
        "activity": "activity description",
        "tips": "practical tip",
        "duration": "estimated time"
      },
      "evening": {
        "activity": "activity description",
        "tips": "practical tip",
        "duration": "estimated time"
      },
      "meals": {
        "breakfast": "restaurant or food recommendation",
        "lunch": "restaurant or food recommendation",
        "dinner": "restaurant or food recommendation with local specialty"
      },
      "transportation": "how to get around this day",
      "highlights": ["top 2-3 things to do or see"],
      "estimatedCost": "rough daily cost estimate (budget/mid/luxury range)"
    }
  ],
  "practicalInfo": {
    "currency": "local currency and exchange tips",
    "language": "local language and key phrases",
    "transportation": "general transport tips for the destination",
    "bestTimeToVisit": "season/climate info",
    "localCustoms": "important cultural etiquette"
  },
  "packingList": {
    "essentials": ["list of must-pack items"],
    "clothing": ["clothing recommendations based on destination/season"],
    "electronics": ["useful gadgets"],
    "documents": ["required documents"]
  },
  "budgetEstimate": {
    "accommodation": "estimated range per night",
    "food": "estimated daily food budget",
    "activities": "estimated activity costs",
    "transportation": "estimated local transport",
    "total": "estimated total trip cost range",
    "currency": "currency name"
  },
  "weatherInfo": {
    "general": "weather overview for the travel period",
    "temperature": "expected temperature range",
    "whatToExpect": "rain/sun/snow expectations"
  },
  "localTips": ["5-7 insider tips for the destination"],
  "emergencyInfo": {
    "emergencyNumber": "local emergency number",
    "touristPolice": "tourist police number if available",
    "nearestHospital": "general advice for medical emergencies"
  }
}

Make the itinerary realistic, exciting, and specific to the actual destinations. Include real attractions, restaurants, and local experiences.

Return ONLY the JSON:
`;

  try {
    const response = await callAI(prompt);
    const parsed = parseJSON(response);

    if (!parsed) {
      // Return a minimal fallback itinerary
      return generateFallbackItinerary(structuredData);
    }

    return parsed;
  } catch (error) {
    console.error('Itinerary generation failed:', error.message);
    return generateFallbackItinerary(structuredData);
  }
};

// ---------------------------------------------------------------------------
// Fallback itinerary when AI fails
// ---------------------------------------------------------------------------

const generateFallbackItinerary = (structuredData) => {
  const destinations = structuredData.destinations?.[0] || 'Your Destination';
  return {
    title: `Your Trip to ${destinations}`,
    summary: `Your travel documents have been processed. Here's a basic itinerary for your trip to ${destinations}.`,
    totalDays: 3,
    primaryDestination: destinations,
    days: [
      {
        day: 1,
        date: structuredData.travelDates?.start || '',
        title: 'Arrival Day',
        morning: { activity: 'Arrive and check into your hotel', tips: 'Rest after your journey', duration: '2-3 hours' },
        afternoon: { activity: 'Explore the local area near your hotel', tips: 'Walk around to get oriented', duration: '2-3 hours' },
        evening: { activity: 'Dinner at a local restaurant', tips: 'Try local cuisine', duration: '2 hours' },
        meals: { breakfast: 'Hotel breakfast', lunch: 'Local café', dinner: 'Local restaurant' },
        transportation: 'Taxi or rideshare from airport',
        highlights: ['Check in', 'Local exploration'],
        estimatedCost: 'Varies',
      },
    ],
    practicalInfo: {
      currency: 'Check local currency',
      language: 'Check local language',
      transportation: 'Use local transport apps',
      bestTimeToVisit: 'Year-round',
      localCustoms: 'Respect local culture and traditions',
    },
    packingList: {
      essentials: ['Passport', 'Travel insurance', 'Phone charger', 'Local currency'],
      clothing: ['Comfortable walking shoes', 'Weather-appropriate clothing'],
      electronics: ['Phone', 'Camera', 'Power adapter'],
      documents: ['Passport', 'Booking confirmations', 'Visa if required'],
    },
    budgetEstimate: {
      accommodation: 'Varies by hotel',
      food: '$30-60/day',
      activities: '$20-50/day',
      transportation: '$10-20/day',
      total: 'Varies',
      currency: 'USD',
    },
    weatherInfo: {
      general: 'Check local weather forecast before departure',
      temperature: 'Varies by season',
      whatToExpect: 'Pack for all weather conditions',
    },
    localTips: [
      'Research local customs before visiting',
      'Download offline maps',
      'Keep emergency contacts handy',
      'Stay hydrated',
      'Carry some local currency for small purchases',
    ],
    emergencyInfo: {
      emergencyNumber: '112 (international)',
      touristPolice: 'Check local listings',
      nearestHospital: 'Ask your hotel for the nearest hospital',
    },
  };
};

// ---------------------------------------------------------------------------
// Mock response for development without AI keys
// ---------------------------------------------------------------------------

const getMockResponse = (prompt) => {
  if (prompt.includes('travel document parser')) {
    return JSON.stringify({
      travelerName: 'John Doe',
      destinations: ['Paris', 'France'],
      flights: [
        {
          flightNumber: 'AF123',
          airline: 'Air France',
          from: 'New York (JFK)',
          to: 'Paris (CDG)',
          departureDate: '2024-06-15',
          departureTime: '10:30',
          arrivalDate: '2024-06-16',
          arrivalTime: '23:45',
          bookingRef: 'MOCK123',
          class: 'Economy',
        },
      ],
      hotels: [
        {
          name: 'Hotel le Marais',
          city: 'Paris',
          checkIn: '2024-06-16',
          checkOut: '2024-06-22',
          bookingRef: 'HTL456',
          roomType: 'Standard Double',
        },
      ],
      travelDates: { start: '2024-06-15', end: '2024-06-22' },
      transportation: [],
      importantNotes: ['Mock data — upload a real document for actual extraction'],
    });
  }
  return JSON.stringify(generateFallbackItinerary({ destinations: ['Mock City'] }));
};

module.exports = { extractStructuredData, generateItinerary };
