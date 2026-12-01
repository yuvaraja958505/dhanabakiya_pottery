// Dhanabakiya Pottery Unified API Client Service

function getApiBase() {
  if (import.meta.env.VITE_API_BASE) {
    return import.meta.env.VITE_API_BASE;
  }
  if (import.meta.env.DEV) {
    return '/api';
  }
  // Live / Production build dynamic path detection
  const pathname = window.location.pathname;
  if (pathname.includes('/dhanabakiya_pottery')) {
    const rootPath = pathname.substring(0, pathname.indexOf('/dhanabakiya_pottery') + '/dhanabakiya_pottery'.length);
    return `${rootPath}/api`;
  }
  return '/api';
}

export async function apiFetch(endpoint, options = {}) {
  const base = getApiBase();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  const url = `${base}/${cleanEndpoint}`;
  
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const config = {
    method: options.method || 'GET',
    headers,
    credentials: 'include',
    ...options
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const res = await fetch(url, config);
    const text = await res.text();
    let json = null;

    if (text && text.trim()) {
      try {
        json = JSON.parse(text);
      } catch (e) {
        // text is not valid JSON
      }
    }

    if (json && typeof json === 'object') {
      if (!res.ok && !json.message) {
        json.message = `HTTP Error ${res.status}`;
      }
      return json;
    } else {
      let errMsg = `Server returned invalid response (HTTP ${res.status})`;
      if (text && text.trim()) {
        // Strip HTML tags if HTML error page was returned
        const stripped = text.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
        errMsg = stripped.length > 150 ? stripped.substring(0, 150) + '...' : stripped;
      }
      return { success: false, message: errMsg || `HTTP Error ${res.status}` };
    }
  } catch (err) {
    console.error('API Request Error:', err);
    return { success: false, message: err.message || 'Network connection failed' };
  }
}

