function buildHeader(active = "") {
  return `
    <div class="wrap">
      <div class="brand">
        <img src="./assets/logo.png" alt="logo">
        <div>
          <div><strong>DevCerts MX</strong></div>
          <div class="badge">"Level up your skills"</div>
        </div>
      </div>
      <nav>
        <a href="index.html" ${active==="home"?'aria-current="page"':''}>Inicio</a>
        <a href="certificaciones.html" ${active==="certs"?'aria-current="page"':''}>Certificaciones</a>
        <a href="contacto.html" ${active==="contact"?'aria-current="page"':''}>Contacto</a>
        <a href="nosotros.html" ${active==="about"?'aria-current="page"':''}>Nosotros</a>
      </nav>
      <div class="user-pill" id="userPill">No autenticado</div>
    </div>
  `;
}

function buildFooter() {
  const now = new Date().toLocaleDateString("es-MX");
  return `
    <div class="wrap">
      <div class="footer-note">© ${new Date().getFullYear()} DevCerts MX — ${now}</div>
      <div>
        <a href="https://www.instagram.com/devcerts_mx?igsh=eGx5bWdreHdydzdn" target="_blank" rel="noopener">Instagram</a>
      </div>
    </div>
  `;
}
