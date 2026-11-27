/**
 * The printed passport record (Document, A4 portrait, one page).
 *
 * The paper twin of the passport page, set tight enough to hold a
 * whole record on a single A4 sheet: an identity strip, the vaccine
 * ledger with its computed "valid until" column, the weight log, and
 * the forward dates the engine projects — signed off by the vet.
 */
import {
  Column,
  Divider,
  Document,
  PageFooter,
  PageNumber,
  Row,
  Span,
  Table,
  TableCell,
  TableRow,
  Text,
  token,
} from "@hyper-elements/react";
import { appointment, clinic, owner, pet, recordFinePrint, vet, weightLog } from "./data";
import { palette, pawTheme, webFonts } from "./theme";
import { ClinicMark, PawPrint } from "./components";
import {
  biscuitAge,
  birthDate,
  formatLong,
  formatShort,
  parseISO,
  recheck,
  returnDate,
  schedule,
  visitDate,
  visitDoses,
} from "./schedule";

function StripFact({ label, value }: { label: string; value: string }) {
  return (
    <Column style={{ gap: 1 }}>
      <Text style={{ apply: ["metaLabel"] }}>{label}</Text>
      <Text style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.3 }}>{value}</Text>
    </Column>
  );
}

export default function PassportRecord() {
  return (
    <Document
      size="A4"
      orientation="portrait"
      margin={[30, 42, 26, 42]}
      theme={pawTheme}
      title={`${pet.name} — Pet Health & Vaccination Record, ${clinic.fullName}`}
      lang="en"
      fonts={webFonts}
      style={{ fontSize: 12, lineHeight: 1.45, gap: 10 }}
    >
      {/* Letterhead. */}
      <Row style={{ alignItems: "start", gap: 20 }}>
        <ClinicMark compact />
        <Column style={{ gap: 2, alignItems: "end" }}>
          <Text style={{ fontFamily: token("fonts.heading"), fontSize: 19, fontWeight: 900, lineHeight: 1.15, color: palette.sage, textAlign: "right" }}>
            Pet Health &amp; Vaccination Record
          </Text>
          <Text style={{ fontSize: 11, color: token("colors.muted"), textAlign: "right" }}>
            Passport no. (microchip) {pet.microchip}
          </Text>
        </Column>
        <PawPrint width={38} height={35} />
      </Row>

      <Divider />

      {/* Identity strip. */}
      <Row style={{ gap: 18 }}>
        <StripFact label="Patient" value={`${pet.name} — ${pet.breed}`} />
        <StripFact label="Born" value={`${formatShort(birthDate)} (${biscuitAge.label})`} />
        <StripFact label="Sex / colour" value={`${pet.sex} · ${pet.colour}`} />
        <StripFact label="Weight" value={`${pet.weightKg} kg`} />
      </Row>
      <Row style={{ gap: 18 }}>
        <StripFact label="Owner" value={owner.fullName} />
        <StripFact label="Owner phone" value={owner.phone} />
        <StripFact label="Allergies" value={pet.allergies} />
        <StripFact label="Registered" value={pet.registeredWith} />
      </Row>

      {/* The vaccine ledger. "Valid until" is the engine's column. */}
      <Column style={{ gap: 6 }}>
        <Text style={{ apply: ["eyebrow"], color: palette.coralDeep, fontSize: 10 }}>Vaccination ledger</Text>
        <Table
          style={{
            cellPadding: [5, 6],
            rowBorder: { width: 1, style: "solid", color: token("colors.border") },
            fontSize: 11.5,
          }}
        >
          <TableRow header>
            <TableCell>Vaccine</TableCell>
            <TableCell>Batch</TableCell>
            <TableCell>Given</TableCell>
            <TableCell>Valid for</TableCell>
            <TableCell>Valid until</TableCell>
            <TableCell style={{ textAlign: "right" }}>Standing</TableCell>
          </TableRow>
          {schedule.map((dose) => (
            <TableRow key={dose.record.name}>
              <TableCell style={{ fontWeight: 600 }}>
                {dose.record.name}
                <Span style={{ color: token("colors.muted") }}> · {dose.record.detail}</Span>
              </TableCell>
              <TableCell>{dose.record.batch}</TableCell>
              <TableCell>{formatShort(dose.given)}</TableCell>
              <TableCell>{dose.record.validityMonths} months</TableCell>
              <TableCell style={{ fontWeight: 700 }}>{formatShort(dose.due)}</TableCell>
              <TableCell style={{ textAlign: "right" }}>
                <Span
                  style={{
                    fontWeight: 700,
                    color: dose.status === "current" ? palette.sage : palette.coralDeep,
                  }}
                >
                  {dose.status === "current" ? "Current" : "Falling due"}
                </Span>
              </TableCell>
            </TableRow>
          ))}
        </Table>
        <Text style={{ fontSize: 10.5, lineHeight: 1.5, color: token("colors.muted") }}>
          “Valid until” is calculated: given date + validity. Correct a given date and this column corrects itself.
        </Text>
      </Column>

      {/* Weight log + forward dates, side by side. */}
      <Row style={{ gap: 28, alignItems: "start" }}>
        <Column style={{ gap: 6, width: 300, flex: "none" }}>
          <Text style={{ apply: ["eyebrow"], color: palette.coralDeep, fontSize: 10 }}>Weight log</Text>
          <Table
            style={{
              cellPadding: [4, 6],
              rowBorder: { width: 1, style: "solid", color: token("colors.border") },
              fontSize: 11.5,
            }}
          >
            <TableRow header>
              <TableCell>Date</TableCell>
              <TableCell>Weight</TableCell>
              <TableCell>Note</TableCell>
            </TableRow>
            {weightLog.map((entry) => (
              <TableRow key={entry.date}>
                <TableCell>{formatShort(parseISO(entry.date))}</TableCell>
                <TableCell style={{ fontWeight: 600 }}>{entry.kg.toFixed(1)} kg</TableCell>
                <TableCell>{entry.note}</TableCell>
              </TableRow>
            ))}
          </Table>
        </Column>
        <Column style={{ gap: 6 }}>
          <Text style={{ apply: ["eyebrow"], color: palette.coralDeep, fontSize: 10 }}>Forward dates</Text>
          <Column style={{ gap: 5 }}>
            <Text style={{ fontSize: 11.5, lineHeight: 1.5 }}>
              <Span style={{ fontWeight: 700 }}>{formatLong(visitDate)}</Span> — {appointment.kind.toLowerCase()} with{" "}
              {vet.name}; {visitDoses.length} boosters fall due and are given at this visit (
              {visitDoses.map((d) => d.record.name).join(", ")}).
            </Text>
            <Text style={{ fontSize: 11.5, lineHeight: 1.5 }}>
              <Span style={{ fontWeight: 700 }}>{formatLong(recheck)}</Span> — weigh-in and dental re-check, six
              months after the visit.
            </Text>
            <Text style={{ fontSize: 11.5, lineHeight: 1.5 }}>
              <Span style={{ fontWeight: 700 }}>{formatLong(returnDate)}</Span> — next boosters fall due; the
              earliest run-out date remaining in the ledger above.
            </Text>
          </Column>
        </Column>
      </Row>

      {/* Sign-off. */}
      <Row style={{ gap: 28, alignItems: "end", padding: [6, 0, 0] }}>
        <Column style={{ gap: 4 }}>
          <Text style={{ fontSize: 11.5 }}>
            Examined and recorded by <Span style={{ fontWeight: 700 }}>{vet.name}</Span>, {vet.role}
          </Text>
          <Text style={{ fontSize: 10.5, color: token("colors.muted") }}>
            Temperament on file: {pet.temperament.toLowerCase()}. Allergies: {pet.allergies.toLowerCase()}.
          </Text>
        </Column>
        <Column style={{ gap: 2, width: 190, flex: "none" }}>
          <Text style={{ fontSize: 11, color: token("colors.muted"), padding: [0, 0, 4], border: { bottom: `1px solid ${palette.sage}` } }}>
            {vet.name}
          </Text>
          <Text style={{ fontSize: 10, color: token("colors.muted") }}>Signature &amp; date</Text>
        </Column>
      </Row>

      <Column style={{ gap: 3, padding: [8, 0, 0], border: { top: `1px solid ${palette.border}` } }}>
        {recordFinePrint.map((line) => (
          <Text key={line} style={{ fontSize: 9.5, lineHeight: 1.45, color: token("colors.muted") }}>
            {line}
          </Text>
        ))}
      </Column>

      <PageFooter style={{ padding: [8, 0, 0], border: { top: `1px solid ${palette.border}` } }}>
        <Row style={{ gap: 16 }}>
          <Text style={{ fontSize: 9.5, color: token("colors.muted") }}>
            {clinic.fullName} · {clinic.addressLines.join(", ")} · {clinic.phone} · {clinic.email}
          </Text>
          <Text style={{ width: 110, textAlign: "right", fontSize: 9.5, color: token("colors.muted") }}>
            Page <PageNumber /> of <PageNumber total />
          </Text>
        </Row>
      </PageFooter>
    </Document>
  );
}
