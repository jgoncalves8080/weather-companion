/**
 * API Route: Weather Proxy
 * 
 * This route acts as a proxy to the OpenWeather API, hiding the API key
 * and providing a clean interface for the frontend.
 */

import { NextRequest, NextResponse } from 'next/server';

// OpenWeather API configuration
const OPENWEATHER_API_URL = 'https://api.openweathermap.org/data/3.0';
const OPENWEATHER_GEO_API_URL = 'https://api.openweathermap.org/geo/1.0';
const OPENWEATHER_API_KEY = process.env.OPENWEATHER_KEY;

// Rate limiting (simple in-memory store - use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

/**
 * Rate limiting middleware
 */
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute window
  const maxRequests = 60; // 60 requests per minute

  const clientData = rateLimitStore.get(ip);
  
  if (!clientData || now > clientData.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (clientData.count >= maxRequests) {
    return false;
  }

  clientData.count++;
  return true;
}

/**
 * Get client IP address
 */
function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  if (realIP) {
    return realIP;
  }
  
  return 'unknown';
}

/**
 * Validate API key
 */
function validateAPIKey(): boolean {
  if (!OPENWEATHER_API_KEY) {
    console.error('OPENWEATHER_KEY environment variable is not set');
    return false;
  }
  return true;
}

/**
 * Handle current weather requests
 */
async function handleCurrentWeather(searchParams: URLSearchParams) {
  const city = searchParams.get('city');
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  if (!city && (!lat || !lon)) {
    return NextResponse.json(
      { error: 'City name or coordinates (lat, lon) are required' },
      { status: 400 }
    );
  }

  // Validate coordinates if provided
  if (lat && lon) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    
    if (isNaN(latitude) || isNaN(longitude)) {
      return NextResponse.json(
        { error: 'Invalid coordinates format' },
        { status: 400 }
      );
    }
    
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return NextResponse.json(
        { error: 'Coordinates out of valid range' },
        { status: 400 }
      );
    }
  }

  // Get coordinates if city is provided
  let latitude = lat ? parseFloat(lat) : null;
  let longitude = lon ? parseFloat(lon) : null;
  
  if (city && !latitude && !longitude) {
    // Get coordinates using Geocoding API
    const geoUrl = `${OPENWEATHER_GEO_API_URL}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${OPENWEATHER_API_KEY}`;
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();
    
    if (!geoResponse.ok || !geoData || geoData.length === 0) {
      return NextResponse.json(
        { error: `City "${city}" not found` },
        { status: 404 }
      );
    }
    
    latitude = geoData[0].lat;
    longitude = geoData[0].lon;
  }

  // Build One Call API 3.0 URL
  const apiUrl = `${OPENWEATHER_API_URL}/onecall?lat=${latitude}&lon=${longitude}&exclude=minutely,alerts&appid=${OPENWEATHER_API_KEY}&units=metric&lang=pt_br`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (!response.ok) {
      // Handle specific OpenWeather API errors
      if (response.status === 404) {
        return NextResponse.json(
          { error: 'City not found' },
          { status: 404 }
        );
      }
      
      if (response.status === 401) {
        console.error('OpenWeather API key is invalid');
        return NextResponse.json(
          { error: 'Service temporarily unavailable' },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { error: data.message || 'Failed to fetch weather data' },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Weather API request failed:', error);
    return NextResponse.json(
      { error: 'Failed to connect to weather service' },
      { status: 503 }
    );
  }
}

/**
 * Handle forecast requests
 */
async function handleForecast(searchParams: URLSearchParams) {
  const city = searchParams.get('city');
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');
  const days = searchParams.get('days') || '5';

  if (!city && (!lat || !lon)) {
    return NextResponse.json(
      { error: 'City name or coordinates (lat, lon) are required' },
      { status: 400 }
    );
  }

  // Validate days parameter
  const daysNum = parseInt(days);
  if (isNaN(daysNum) || daysNum < 1 || daysNum > 16) {
    return NextResponse.json(
      { error: 'Days must be between 1 and 16' },
      { status: 400 }
    );
  }

  // Validate coordinates if provided
  if (lat && lon) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    
    if (isNaN(latitude) || isNaN(longitude)) {
      return NextResponse.json(
        { error: 'Invalid coordinates format' },
        { status: 400 }
      );
    }
    
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return NextResponse.json(
        { error: 'Coordinates out of valid range' },
        { status: 400 }
      );
    }
  }

  // Get coordinates if city is provided
  let latitude = lat ? parseFloat(lat) : null;
  let longitude = lon ? parseFloat(lon) : null;
  
  if (city && !latitude && !longitude) {
    // Get coordinates using Geocoding API
    const geoUrl = `${OPENWEATHER_GEO_API_URL}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${OPENWEATHER_API_KEY}`;
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();
    
    if (!geoResponse.ok || !geoData || geoData.length === 0) {
      return NextResponse.json(
        { error: `City "${city}" not found` },
        { status: 404 }
      );
    }
    
    latitude = geoData[0].lat;
    longitude = geoData[0].lon;
  }

  // Build One Call API 3.0 URL for forecast
  const apiUrl = `${OPENWEATHER_API_URL}/onecall?lat=${latitude}&lon=${longitude}&exclude=minutely,alerts&appid=${OPENWEATHER_API_KEY}&units=metric&lang=pt_br`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (!response.ok) {
      // Handle specific OpenWeather API errors
      if (response.status === 404) {
        return NextResponse.json(
          { error: 'City not found' },
          { status: 404 }
        );
      }
      
      if (response.status === 401) {
        console.error('OpenWeather API key is invalid');
        return NextResponse.json(
          { error: 'Service temporarily unavailable' },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { error: data.message || 'Failed to fetch forecast data' },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Forecast API request failed:', error);
    return NextResponse.json(
      { error: 'Failed to connect to weather service' },
      { status: 503 }
    );
  }
}

/**
 * Main API handler
 */
export async function GET(request: NextRequest) {
  // Check if API key is configured
  if (!validateAPIKey()) {
    return NextResponse.json(
      { error: 'Weather service not configured' },
      { status: 503 }
    );
  }

  // Rate limiting
  const clientIP = getClientIP(request);
  if (!checkRateLimit(clientIP)) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  try {
    switch (type) {
      case 'current':
        return await handleCurrentWeather(searchParams);
      
      case 'forecast':
        return await handleForecast(searchParams);
      
      default:
        // Default to current weather for backward compatibility
        return await handleCurrentWeather(searchParams);
    }
  } catch (error) {
    console.error('Weather API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Handle OPTIONS requests for CORS
 */
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
