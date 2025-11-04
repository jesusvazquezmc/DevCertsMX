function getSession() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const paid = localStorage.getItem("paid") === "true";
  return { token, user, paid };
}
function setSession({ token, user }) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("paid");
}

async function handleLogin() {
  const account = document.getElementById("loginAccount").value.trim();
  const password = document.getElementById("loginPassword").value.trim();
  const data = await apiLogin(account, password);
  if (!data.ok) {
    Swal.fire("Error", "Credenciales inválidas", "error");
    return;
  }
  setSession({ token: data.token, user: data.user });
  renderUserPill();
  Swal.fire("Acceso permitido", `Bienvenido, ${data.user.fullName}`, "success");
}

async function handleLogout() {
  const { token } = getSession();
  if (token) await apiLogout(token);
  clearSession();
  renderUserPill();
  Swal.fire("Sesión cerrada", "Has salido del sistema", "info");
}

function renderUserPill() {
  const pill = document.getElementById("userPill");
  const { user, paid } = getSession();
  if (user) {
    pill.textContent = `Usuario: ${user.account} | ${user.fullName}${paid ? " | Pago ✓" : ""}`;
  } else {
    pill.textContent = "No autenticado";
  }
}
