export default async function api(path, body, method = body ? "POST" : "GET") {
  const res = await fetch("/api" + path, { method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionStorage.getItem("token")}` }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Cannot reach the server.");
  return data;
}
