// src/lib/api.ts
type ApiRequestOptions = Omit<RequestInit, "body"> & { body?: BodyInit | Record<string, unknown> | null };

export const fetchWithAuth = async (url: string, options: ApiRequestOptions = {}) => {
  const token = localStorage.getItem("token");
  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  const headers = new Headers(options.headers || {});
  if (token) {
    headers.append("Authorization", `Bearer ${token}`);
  }

  let body: BodyInit | null | undefined;
  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
      body = JSON.stringify(options.body);
      if (!headers.has('Content-Type')) {
          headers.append('Content-Type', 'application/json');
      }
  } else if (typeof options.body === 'string' || options.body instanceof FormData) {
      body = options.body;
  }


  const response = await fetch(`${baseUrl}${url}`, {
    ...options,
    body,
    headers,
  });

  return response;
};

export const fetchApi = async (url: string, options: ApiRequestOptions = {}) => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  const headers = new Headers(options.headers || {});

  let body: BodyInit | null | undefined;
  if (options.body && typeof options.body === "object" && !(options.body instanceof FormData)) {
    body = JSON.stringify(options.body);
    if (!headers.has("Content-Type")) {
      headers.append("Content-Type", "application/json");
    }
  } else if (typeof options.body === "string" || options.body instanceof FormData) {
    body = options.body;
  }

  const response = await fetch(`${baseUrl}${url}`, {
    ...options,
    body,
    headers,
  });

  return response;
};
