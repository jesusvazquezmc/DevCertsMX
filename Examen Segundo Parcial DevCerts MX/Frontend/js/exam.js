let EXAM = { questions: [], answers: [], timer: null, secondsLeft: 0 };

function mountLoginControls() {
  const btnLogin = document.getElementById("btnLogin");
  const btnLogout = document.getElementById("btnLogout");
  if (btnLogin) btnLogin.addEventListener("click", handleLogin);
  if (btnLogout) btnLogout.addEventListener("click", handleLogout);
}

async function handlePay() {
  const { token } = getSession();
  if (!token) return Swal.fire("Aviso", "Primero inicia sesión", "info");
  const res = await apiPay(token);
  if (res.ok) {
    localStorage.setItem("paid", "true");
    renderUserPill();
    Swal.fire("Pago realizado", "Tu pago quedó registrado", "success");
  } else {
    Swal.fire("Aviso", res.message || "No se pudo procesar", "warning");
  }
}

async function startExam() {
  const { token, user, paid } = getSession();
  if (!user) return Swal.fire("Aviso", "Debes iniciar sesión", "info");
  if (!paid) return Swal.fire("Aviso", "Debes realizar el pago", "info");

  const cfg = await apiConfig();
  if (!cfg.ok) return Swal.fire("Error", "No se pudo cargar configuración", "error");

  const data = await apiStart(token);
  if (!data.ok) return Swal.fire("Aviso", data.message || "No se pudo iniciar", "warning");

  EXAM.questions = data.questions;
  EXAM.answers = EXAM.questions.map(q => ({ id: q.id, answer: "" }));
  EXAM.secondsLeft = cfg.durationSeconds;

  renderExam(user.fullName, cfg);
  runTimer(cfg.durationSeconds);
}

function renderExam(fullName, cfg) {
  const container = document.getElementById("examRoot");
  container.innerHTML = `
    <div class="card">
      <div><strong>Presenta:</strong> ${fullName}</div>
      <div><strong>Certificación:</strong> ${cfg.certificationName} | <strong>Tiempo:</strong> <span class="timer" id="timerSpan"></span></div>
    </div>
    ${EXAM.questions.map((q, idx) => `
      <div class="card quiz-card">
        <p><strong>${idx+1}.</strong> ${q.text}</p>
        ${q.options.map(opt => `
          <label>
            <input type="radio" name="q_${q.id}" value="${opt}">
            ${opt}
          </label>
        `).join("")}
      </div>
    `).join("")}
    <button class="btn" id="btnSubmitExam">Enviar respuestas</button>
  `;

  document.getElementById("btnSubmitExam").addEventListener("click", submitExam);
  // registrar selección
  EXAM.questions.forEach(q => {
    document.querySelectorAll(`input[name="q_${q.id}"]`).forEach(r => {
      r.addEventListener("change", e => {
        const item = EXAM.answers.find(a => a.id === q.id);
        if (item) item.answer = e.target.value;
      });
    });
  });
}

async function submitExam(auto = false) {
  const { token } = getSession();
  if (!token) return;
  clearInterval(EXAM.timer);

  const res = await apiSubmit(token, EXAM.answers);
  if (!res.ok) {
    return Swal.fire("Aviso", res.message || "No se pudo enviar", "warning");
  }

  const container = document.getElementById("examRoot");
  container.innerHTML = `
    <h2>Resultado: ${res.score}/${res.total} ${res.passed ? "✅ Aprobado" : "❌ No aprobado"}</h2>
    ${res.details.map(d => `
      <div class="card">
        <p>${d.text}</p>
        <p>Tu respuesta: ${d.yourAnswer ?? "(sin responder)"} | Correcta: ${d.correctAnswer}</p>
        <p>${d.correct ? "✔" : "✖"}</p>
      </div>
    `).join("")}
    ${res.passed ? `<button class="btn" id="btnCert">Descargar certificado (PDF)</button>` : ""}
  `;

  if (res.passed) {
    document.getElementById("btnCert").addEventListener("click", async () => {
      const blob = await apiCertificate(token);
      if (!blob) return Swal.fire("Error", "No se pudo obtener el PDF", "error");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "certificado.pdf";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  if (auto) {
    Swal.fire("Tiempo agotado", "Tus respuestas fueron enviadas automáticamente", "info");
  } else {
    Swal.fire("Enviado", "Tus respuestas han sido evaluadas", "success");
  }
}

function runTimer(seconds) {
  const el = document.getElementById("timerSpan");
  function fmt(s) {
    const m = Math.floor(s/60).toString().padStart(2,"0");
    const r = (s%60).toString().padStart(2,"0");
    return `${m}:${r}`;
  }
  el.textContent = fmt(seconds);
  EXAM.timer = setInterval(() => {
    seconds--;
    el.textContent = fmt(seconds);
    if (seconds <= 0) {
      clearInterval(EXAM.timer);
      submitExam(true);
    }
  }, 1000);
}
