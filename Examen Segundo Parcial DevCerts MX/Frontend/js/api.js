const API_BASE = "http://localhost:3000/api";

async function apiLogin(account, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ account, password })
  });
  return res.json();
}

async function apiLogout(token) {
  const res = await fetch(`${API_BASE}/auth/logout`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${token}` }
  });
  return res.json();
}

async function apiPay(token) {
  const res = await fetch(`${API_BASE}/auth/pay`, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ token })
  });
  return res.json();
}

async function apiConfig() {
  const res = await fetch(`${API_BASE}/questions/config`);
  return res.json();
}

async function apiStart(token) {
  const res = await fetch(`${API_BASE}/questions/start`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${token}` }
  });
  return res.json();
}

async function apiSubmit(token, answers) {
  const res = await fetch(`${API_BASE}/questions/submit`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${token}`, "Content-Type":"application/json" },
    body: JSON.stringify({ answers })
  });
  return res.json();
}

async function apiCertificate(token) {
  const res = await fetch(`${API_BASE}/certificate/pdf`, {
    method: "GET",
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (!res.ok) return null;
  const blob = await res.blob();
  return blob;
}

async function apiContact(payload) {
  const res = await fetch(`${API_BASE}/contact`, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify(payload)
  });
  return res.json();
}
