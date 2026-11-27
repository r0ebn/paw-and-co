/**
 * Build: validate every template, then render everything into `out/`.
 *
 *   npm run build
 *
 * The gate is `validate()`: any error fails the build, warnings are
 * printed. The email also goes through the `@hyper-elements/email-clients`
 * plugin, and per-client previews land in `out/clients/`.
 *
 * Outputs:
 *   out/email.html, out/email.txt          the appointment letter + text twin
 *   out/passport.html                      the pet passport page
 *   out/record.html, out/record.pdf        the printed record (1 page A4)
 *   out/patient-of-the-month.png/.svg      the award card, 1080 x 1080
 *   out/clients/*.html                     the letter as Outlook, Gmail
 *                                          and Apple Mail draw it
 *
 * Nothing is fetched at build time: the PDF and the card receive their
 * fonts as local WOFF files from the @fontsource packages (src/fonts.ts).
 */
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { ElementsError, formatDiagnostics, render, validate } from "@hyper-elements/react";
import { renderPdf } from "@hyper-elements/react/pdf";
import { renderImage } from "@hyper-elements/react/image";
import { emailClients, renderInEmailClients } from "@hyper-elements/email-clients";
import AppointmentLetter from "../src/email";
import PetPassport from "../src/page";
import PassportRecord from "../src/document";
import PatientOfTheMonth from "../src/canvas";
import { loadFontFiles } from "../src/fonts";

const OUT = new URL("../out/", import.meta.url);

function report(name: string, diagnostics: { severity: string }[] | readonly { severity: string }[], formatted: string) {
  const errors = diagnostics.filter((d) => d.severity === "error").length;
  const warnings = diagnostics.filter((d) => d.severity === "warning").length;
  console.log(`\n== ${name}: ${errors} error(s), ${warnings} warning(s)`);
  if (formatted.trim()) console.log(formatted);
  return errors;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(new URL("clients/", OUT), { recursive: true });

  const clientsPlugin = await emailClients();

  let errors = 0;
  const emailEl = createElement(AppointmentLetter);
  const pageEl = createElement(PetPassport);
  const documentEl = createElement(PassportRecord);
  const canvasEl = createElement(PatientOfTheMonth);

  const emailValidation = validate(emailEl, { plugins: [clientsPlugin] });
  errors += report("validate email (+ email-clients)", emailValidation.diagnostics, formatDiagnostics(emailValidation.diagnostics));
  const pageValidation = validate(pageEl);
  errors += report("validate page", pageValidation.diagnostics, formatDiagnostics(pageValidation.diagnostics));
  const documentValidation = validate(documentEl);
  errors += report("validate document", documentValidation.diagnostics, formatDiagnostics(documentValidation.diagnostics));
  const canvasValidation = validate(canvasEl);
  errors += report("validate canvas", canvasValidation.diagnostics, formatDiagnostics(canvasValidation.diagnostics));
  if (errors > 0) {
    console.error(`\nBuild failed: ${errors} validation error(s).`);
    process.exitCode = 1;
    return;
  }

  const email = await render(emailEl, { plugins: [clientsPlugin] });
  report("render email", email.diagnostics, formatDiagnostics(email.diagnostics));
  await writeFile(new URL("email.html", OUT), email.html);
  await writeFile(new URL("email.txt", OUT), email.text);
  console.log("Wrote out/email.html, out/email.txt");

  const previews = await renderInEmailClients(emailEl, {
    emailClients: ["outlook", "gmail", "apple-mail"],
    fonts: "inline",
  });
  for (const preview of previews.previews) {
    await writeFile(new URL(`clients/${preview.filename}`, OUT), preview.html);
    console.log(`Wrote out/clients/${preview.filename}`);
  }
  for (const skipped of previews.skipped) {
    console.log(`Skipped client preview: ${skipped.client} — ${skipped.reason}`);
  }
  report("email-clients previews", previews.diagnostics, formatDiagnostics(previews.diagnostics));

  const page = await render(pageEl);
  report("render page", page.diagnostics, formatDiagnostics(page.diagnostics));
  await writeFile(new URL("passport.html", OUT), page.html);
  console.log("Wrote out/passport.html");

  const document = await render(documentEl);
  report("render document", document.diagnostics, formatDiagnostics(document.diagnostics));
  await writeFile(new URL("record.html", OUT), document.html);
  console.log("Wrote out/record.html");

  const fonts = await loadFontFiles();
  console.log(`\nLoaded ${fonts.length} font files for the PDF and image engines`);
  const pdf = await renderPdf(documentEl, { fonts });
  report("renderPdf record", pdf.diagnostics, formatDiagnostics(pdf.diagnostics));
  await writeFile(new URL("record.pdf", OUT), pdf.pdf);
  console.log(`Wrote out/record.pdf (${pdf.pdf.length} bytes)`);

  const png = await renderImage(canvasEl, { fonts });
  report("renderImage award card (png)", png.diagnostics, formatDiagnostics(png.diagnostics));
  await writeFile(new URL("patient-of-the-month.png", OUT), png.image);
  console.log(`Wrote out/patient-of-the-month.png (${png.width}x${png.height}, ${png.image.length} bytes)`);

  const svg = await renderImage(canvasEl, { fonts, format: "svg" });
  report("renderImage award card (svg)", svg.diagnostics, formatDiagnostics(svg.diagnostics));
  await writeFile(new URL("patient-of-the-month.svg", OUT), svg.image);
  console.log(`Wrote out/patient-of-the-month.svg (${svg.image.length} bytes)`);

  // The README shows the outputs, and `out/` is gitignored — so copies
  // live in `docs/`, refreshed on every build.
  await mkdir(new URL("../docs/screenshots/", import.meta.url), { recursive: true });
  await copyFile(new URL("patient-of-the-month.svg", OUT), new URL("../docs/patient-of-the-month.svg", import.meta.url));
  await copyFile(new URL("patient-of-the-month.png", OUT), new URL("../docs/screenshots/canvas.png", import.meta.url));
  console.log("Copied award card to docs/patient-of-the-month.svg and docs/screenshots/canvas.png");

  console.log("\nBuild complete.");
}

main().catch((error) => {
  if (error instanceof ElementsError) {
    console.error(formatDiagnostics(error.diagnostics));
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});
