// export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api"
export const BASE_URL = import.meta.env.VITE_API_URL || "https://backend-zege.onrender.com/api"

export const getAuthToken = () => localStorage.getItem("token")
export const getUserRole = () => localStorage.getItem("role")
export const getUserId = () => localStorage.getItem("user_id")

export async function LoginFetch(
  endpoint,
  method,
  options = {}
) {
  const url = `${BASE_URL}/${endpoint}`;

  const response = await fetch(url, {
    method: method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Request failed: ${response.status} - ${errorText}`);
  }

  return response;
}


export async function apiFetch(
  endpoint,
  method = 'GET',
  body,
  options= {},
  user = true,
){
  if (token && user) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
    ...options,
  };

  if (body) {
    config.body = JSON.stringify({
      ...body,
      token,
    });
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Request failed: ${response.status} - ${errorText}`);
  }

  return response.json();
}