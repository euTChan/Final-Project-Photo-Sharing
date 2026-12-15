const API_BASE = "http://localhost:8081";

export function getAuthHeaders(isJson = true) {
  const token = localStorage.getItem("token");
  const headers = {};
  if (isJson) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

async function fetchModel(url) {
  const response = await fetch(`${API_BASE}${url}`, {
    method: "GET",
    headers: getAuthHeaders(true),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export { API_BASE };
export default fetchModel;