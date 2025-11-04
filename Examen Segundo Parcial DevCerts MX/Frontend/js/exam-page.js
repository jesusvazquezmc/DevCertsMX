// Reutilizamos funciones de exam.js pero aquí disparamos todo al cargar la página
let EXAM = { questions: [], answers: [], timer: null };

function secondsToMMSS(s) {
  const m = Math.floor(s/60).toString().padStart(2,"0");
  const r = (s%60).toString().padStart(2,"0");
  return `${m}:${r}`;
}

async function bootExamPage() {
  const { token, user, paid } = getSession();

  // Validaciones básicas
  if (!user) {
    await Swal.fire("Aviso", "Debes iniciar sesión para presentar el examen.", "info");
    location.href = "certificaciones.html";
    return;
  }
  if (!paid) {
    await Swal.fire("Aviso", "Debes realizar el pago antes de iniciar el examen.", "info");
    location.href = "certificaciones.html";
    return;
  }

  // (Opcional) podrías soportar múltiples certificaciones vía querystring ?cert=jsnode
  const certName = "JS/Node Certification (Activa)";
  const examTitleEl = document.getElementById("examTitle");
  examTitleEl.textContent = `Examen — ${certName}`;

  // Traer configuración (tiempo, puntaje mínimo, etc.)
  const cfg = await apiConfig();
  if (!cfg.ok) {
    await Swal.fire("Error", "No se pudo cargar la configuración del examen.", "error");
    location.href = "certificaciones.html";
    return;
  }

  // Iniciar intento (questions/start)
  const start = await apiStart(token);
  if (!start.ok) {
    await Swal.fire("Aviso", start.message || "No se pudo iniciar el examen.", "warning");
    location.href = "certificaciones.html";
    return;
  }

  // Render info (participante, temporizador, etc.)
  const info = document.getElementById("examInfo");
  info.innerHTML = `
    <div><strong>Participante:</strong> ${user.fullName}</div>
    <div><strong>Certificación:</strong> ${cfg.certificationName}</div>
    <div><strong>Tiempo total:</strong> ${Math.floor(cfg.durationSeconds/60)} min</div>
    <div><strong>Tiempo restante:</strong> <span class="timer" id="timerSpan">${secondsToMMSS(cfg.durationSeconds)}</span></div>
    <div style="margin-top:10px;"><a href="certificaciones.html">← Regresar a certificaciones</a></div>
  `;

  // Preparar estado y pintar preguntas
  EXAM.questions = start.questions;
  EXAM.answers = EXAM.questions.map(q => ({ id: q.id, answer: "" }));

  renderExamQuestions();
  runTimer(cfg.durationSeconds, async () => {
    await submitExam(true); // auto envío al terminar el tiempo
  });
}

function renderExamQuestions() {
  const container = document.getElementById("examRoot");
  container.innerHTML = `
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

  // Registrar selección
  EXAM.questions.forEach(q => {
    document.querySelectorAll(`input[name="q_${q.id}"]`).forEach(r => {
      r.addEventListener("change", e => {
        const item = EXAM.answers.find(a => a.id === q.id);
        if (item) item.answer = e.target.value;
      });
    });
  });

  document.getElementById("btnSubmitExam").addEventListener("click", () => submitExam(false));
}

function runTimer(seconds, onEnd) {
  const el = document.getElementById("timerSpan");
  el.textContent = secondsToMMSS(seconds);
  EXAM.timer = setInterval(async () => {
    seconds--;
    el.textContent = secondsToMMSS(seconds);
    if (seconds <= 0) {
      clearInterval(EXAM.timer);
      if (typeof onEnd === "function") await onEnd();
    }
  }, 1000);
}

async function submitExam(auto) {
  const { token } = getSession();
  if (!token) return;

  clearInterval(EXAM.timer);
  const res = await apiSubmit(token, EXAM.answers);

  if (!res.ok) {
    await Swal.fire("Aviso", res.message || "No se pudo enviar el examen.", "warning");
    return;
  }

  // Mostrar resultados en la misma página de examen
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
    <div style="display:flex; gap:10px; margin-top:10px;">
      ${res.passed ? `<button class="btn" id="btnCert">Descargar certificado (PDF)</button>` : ""}
      <a class="btn" href="certificaciones.html" style="text-decoration:none; display:inline-block;">Volver</a>
    </div>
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
    Swal.fire("Tiempo agotado", "Tus respuestas fueron enviadas automáticamente.", "info");
  } else {
    Swal.fire("Enviado", "Tus respuestas han sido evaluadas.", "success");
  }
}
