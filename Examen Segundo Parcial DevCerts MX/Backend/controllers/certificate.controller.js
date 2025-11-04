const PDFDocument = require("pdfkit");
const path = require("path");
const USERS = require("../data/users");

const getPdf = (req, res) => {
  console.log("Acceso a /api/certificate/pdf - DevCerts MX");
  console.log("Se ha descargado el certificado");
  const session = req.session;
  if (!session.passed) {
    return res.status(403).json({ ok: false, message: "No aprobado o sin evaluación." });
  }
  if (!session.certificateIssued) {
    session.certificateIssued = true;
  }

  const user = USERS.find(u => u.id === session.userId);
  const today = new Date();
  const dateStr = today.toLocaleDateString("es-MX");
  const city = user.city || "Aguascalientes";
  const company = "DevCerts MX";

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="certificado_${user.account}.pdf"`);

  const doc = new PDFDocument({ size: "A4", margin: 50 });
  doc.pipe(res);

  // rutas de imagen
  const logoPath = path.join(__dirname, "../assets/logo.png");
  const firmaJuan = path.join(__dirname, "../assets/firma_juan.png");
  const firmaArturo = path.join(__dirname, "../assets/firma_arturo.png");
  const firmaLuis = path.join(__dirname, "../assets/firma_luis.png");

  // ====== fondo y marco ======
  doc.rect(0, 0, doc.page.width, doc.page.height).fill("#f9fafb"); // fondo suave
  doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60)
     .lineWidth(2).stroke("#003366"); // marco azul

  // ====== encabezado ======
  doc.image(logoPath, 80, 45, { width: 80 });
  doc.fillColor("#003366").fontSize(28).font("Helvetica-Bold")
     .text(company, 0, 50, { align: "center" });
  doc.fontSize(16).font("Helvetica")
     .text("constancia oficial de certificación", { align: "center" });

  // linea decorativa
  doc.moveTo(100, 110).lineTo(500, 110).stroke("#003366");

  // ====== cuerpo ======
  doc.moveDown(3);
  doc.fillColor("black").fontSize(12).text("por medio del presente se hace constar que:", { align: "center" });
  doc.moveDown(1);

  doc.font("Helvetica-Bold").fontSize(22).fillColor("#003366")
     .text(user.fullName.toUpperCase(), { align: "center", underline: true });
  doc.moveDown(1);

  doc.font("Helvetica").fontSize(13).fillColor("black")
     .text("ha aprobado satisfactoriamente el examen de certificación", { align: "center" });
  doc.font("Helvetica-Bold").text("JS/Node Certification (Activa)", { align: "center" });
  doc.moveDown(1);

  doc.font("Helvetica").fontSize(12)
     .text(`fecha del examen: ${dateStr}`, { align: "center" })
     .text(`ciudad: ${city}`, { align: "center" })
     .text(`puntuación: ${session.score}/8`, { align: "center" });

  // ====== firmas ======
  const firmaY = 580;
  doc.image(firmaJuan, 70, firmaY - 40, { width: 120 });
  doc.image(firmaArturo, 230, firmaY - 40, { width: 120 });
  doc.image(firmaLuis, 390, firmaY - 40, { width: 120 });

  doc.font("Helvetica").fontSize(11).fillColor("black");
  doc.text("juan jesus vazquez", 70, firmaY + 50, { align: "left" });
  doc.text("coordinador académico", 70, firmaY + 65, { align: "left" });

  doc.text("arturo picazo", 230, firmaY + 50, { align: "left" });
  doc.text("director técnico", 230, firmaY + 65, { align: "left" });

  doc.text("luis f. barragan", 390, firmaY + 50, { align: "left" });
  doc.text("ceo devcerts mx", 390, firmaY + 65, { align: "left" });

  // ====== pie ======
  doc.moveDown(4);
  doc.fontSize(10).fillColor("gray")
     .text(`${company} — © ${new Date().getFullYear()}`, 0, 740, { align: "center" });

  doc.end();
};

module.exports = { getPdf };
