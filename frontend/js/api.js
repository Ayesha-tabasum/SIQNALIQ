const API_URL = "https://siqnaliq-production-9bf50a64.up.railway.app";

export async function api(path, body, method = body ? "POST" : "GET") {
  const response = await fetch(API_URL + "/api" + path, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && !location.pathname.endsWith("login.html")) {
    location.href = "/login.html";
  }

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Check the values and try again."
    );
  }

  return data;
}
