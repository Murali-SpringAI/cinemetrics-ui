const BASE_URL = 'https://cinemetrics-backend-299059848972.us-central1.run.app';

export const checkHealth = async () => {
  try {
    const res = await fetch(`${BASE_URL}/actuator/health`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    if (!res.ok) throw new Error('Health check failed');
    const data = await res.json();
    return data.status === 'UP';
  } catch (err) {
    console.error('Health check error:', err);
    return false;
  }
};

export const queryAgent = async (queryText) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 60000); // 60s timeout for agent queries

  try {
    const res = await fetch(`${BASE_URL}/api/agent/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ query: queryText }),
      signal: controller.signal,
    });
    
    clearTimeout(id);

    if (!res.ok) {
      throw new Error(`Agent query failed with status: ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    clearTimeout(id);
    console.error('Agent query error:', err);
    throw err;
  }
};

export const getBriefing = async () => {
  try {
    const res = await fetch(`${BASE_URL}/api/analytics/briefing`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (res.status === 204 || res.status === 404) {
      return null;
    }
    
    if (!res.ok) {
      throw new Error(`Briefing request failed with status: ${res.status}`);
    }
    
    // Check if the response body is empty before parsing as JSON
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch (err) {
    console.error('Briefing fetch error:', err);
    return null; // Return null so frontend fallback can trigger
  }
};

// Warm up backend with retries (polling health every 2 seconds)
export const warmUpBackend = async (onProgress) => {
  let isWarm = false;
  let attempts = 0;
  const maxAttempts = 30; // 60 seconds max

  while (!isWarm && attempts < maxAttempts) {
    attempts++;
    if (onProgress) onProgress(attempts, maxAttempts);
    isWarm = await checkHealth();
    if (!isWarm) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  return isWarm;
};

export const getAnalyticsFilms = async () => {
  try {
    const res = await fetch(`${BASE_URL}/api/analytics/films`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (!res.ok) {
      throw new Error(`Films request failed with status: ${res.status}`);
    }
    
    return await res.json();
  } catch (err) {
    console.error('Films fetch error:', err);
    throw err;
  }
};

export const getChartData = async (filmId) => {
  try {
    const res = await fetch(`${BASE_URL}/api/analytics/chart-data/${filmId}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!res.ok) {
      throw new Error(`Chart data request failed with status: ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.error('Chart data fetch error:', err);
    throw err;
  }
};
