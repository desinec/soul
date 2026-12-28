/* =========================================================
   SOUL – kontakt obrazac (Google Apps Script)
   Prima poruke s web stranice i šalje ih na e-mail Google
   računa na kojem je skripta postavljena. Ništa ne sprema.

   Ova datoteka je samo kopija: skripta radi na script.google.com.
   Upute za postavljanje su u README.md.
   ========================================================= */

var POLJA = ["Ime i prezime", "Kontakt", "Tema", "Poruka"];
var OBAVEZNA = ["Ime i prezime", "Kontakt", "Poruka"];

function doPost(e) {
  try {
    var ulaz = JSON.parse(e.postData.contents), p = {};
    if (ulaz.obrazac !== "Poruka") return odgovor({ success: false, message: "Nepoznat obrazac" });
    POLJA.forEach(function (k) { p[k] = String(ulaz[k] == null ? "" : ulaz[k]).trim().slice(0, 2000); });
    var fali = OBAVEZNA.filter(function (k) { return !p[k]; });
    if (fali.length) return odgovor({ success: false, message: "Nedostaje: " + fali.join(", ") });

    var mail = {
      to: Session.getEffectiveUser().getEmail(),
      name: "Soul – web stranica",
      subject: ("Poruka s web stranice: " + (p["Tema"] || p["Ime i prezime"])).replace(/\s+/g, " ").slice(0, 150),
      body: POLJA.map(function (k) { return k + ": " + (p[k] || "–"); }).join("\n")
    };
    /* "Odgovori" u pošti ide ravno pošiljatelju */
    if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(p["Kontakt"])) mail.replyTo = p["Kontakt"];
    MailApp.sendEmail(mail);
    return odgovor({ success: true });
  } catch (x) {
    console.error(x);
    return odgovor({ success: false, message: "Greška pri slanju" });
  }
}

/* kad se link otvori u pregledniku: samo provjera da skripta radi */
function doGet() {
  return ContentService.createTextOutput("Obrazac radi.");
}

function odgovor(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
