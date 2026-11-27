/**
 * The appointment letter (Email, 600px).
 *
 * Written as a letter, not a dashboard: a greeting, a slip with the
 * visit details, then the part the schedule engine wrote — the doses
 * that fall due around this visit, each with the date its protection
 * runs out, worked out from when it was last given. It closes with
 * what happens after the visit: the next date on Biscuit's calendar,
 * again computed, not typed.
 */
import {
  Button,
  Column,
  Divider,
  Email,
  Heading,
  Link,
  List,
  ListItem,
  Row,
  Section,
  Span,
  Table,
  TableCell,
  TableRow,
  Text,
  token,
} from "@hyper-elements/react";
import { appointment, clinic, estimateLines, estimateTotalCents, owner, pet, usd, vet } from "./data";
import { palette, pawTheme, webFonts } from "./theme";
import { ClinicFooter, ClinicMark, IdentityLine } from "./components";
import {
  biscuitAge,
  formatLong,
  formatShort,
  formatWithWeekday,
  returnDate,
  schedule,
  visitDate,
  visitDoses,
} from "./schedule";

export default function AppointmentLetter() {
  return (
    <Email
      width={600}
      theme={pawTheme}
      title={`Biscuit's appointment is booked — ${clinic.fullName}`}
      previewText={`${owner.firstName}, Biscuit's wellness exam is on ${formatWithWeekday(visitDate)} at ${appointment.time}. ${visitDoses.length} vaccinations fall due at this visit.`}
      lang="en"
      fonts={webFonts}
      style={{ gap: 0 }}
    >
      <Section
        tokens={{ colors: { background: palette.sage, foreground: palette.cream } }}
        style={{ backgroundColor: palette.sage, padding: [30, 40], gap: 20, mobile: { padding: [24, 24] } }}
      >
        <Row style={{ alignItems: "center" }}>
          <ClinicMark light />
          <Text style={{ apply: ["pill"], textAlign: "right", mobile: { textAlign: "left" } }}>Appointment confirmed</Text>
        </Row>
      </Section>

      <Section style={{ padding: [32, 40], gap: 24, mobile: { padding: [24, 24] } }}>
        <Column style={{ gap: 12 }}>
          <Heading level={1}>Biscuit is booked in, {owner.firstName}.</Heading>
          <Text style={{ fontSize: 16.5, lineHeight: 1.65 }}>
            {pet.name} — {biscuitAge.label} old now, and due for his annual once-over — has a wellness exam with{" "}
            {vet.name} on <Span style={{ fontWeight: 700 }}>{formatWithWeekday(visitDate)}</Span>. We have also
            checked his vaccination record against the calendar:{" "}
            <Span style={{ fontWeight: 700 }}>
              {visitDoses.length} of his {schedule.length} vaccinations run out around this visit
            </Span>
            , so we will refresh them while he is here. The details are below.
          </Text>
        </Column>

        {/* The appointment slip. */}
        <Column style={{ apply: ["card"], backgroundColor: palette.cream, gap: 12 }}>
          <Text style={{ apply: ["eyebrow"], color: palette.coralDeep }}>The visit</Text>
          <IdentityLine label="When" value={`${formatLong(visitDate)} at ${appointment.time}`} sub={`Please arrive by ${appointment.arriveBy} · about ${appointment.durationMinutes} minutes`} />
          <IdentityLine label="What" value={appointment.kind} sub={appointment.room} />
          <IdentityLine label="With" value={appointment.vetName} sub={vet.role} />
          <IdentityLine label="Booking ref" value={appointment.code} sub={`Patient: ${pet.name}, ${pet.breed}`} />
        </Column>

        {/* The engine's part: doses falling due, with computed run-out dates. */}
        <Column style={{ gap: 12 }}>
          <Text style={{ apply: ["eyebrow"], color: palette.coralDeep }}>Vaccinations falling due</Text>
          <Text style={{ fontSize: 15, lineHeight: 1.6 }}>
            Each date below is when the last dose stops protecting him — counted from the day it was given and how
            long that vaccine lasts:
          </Text>
          <List style={{ gap: 10, fontSize: 15, lineHeight: 1.55, indent: 20 }}>
            {visitDoses.map((dose) => (
              <ListItem key={dose.record.name}>
                <Span style={{ fontWeight: 700 }}>{dose.record.name}</Span> — given {formatShort(dose.given)},
                protection ends <Span style={{ fontWeight: 700 }}>{formatShort(dose.due)}</Span>. Done at this visit.
              </ListItem>
            ))}
          </List>
          <Text style={{ fontSize: 15, lineHeight: 1.6 }}>
            After this visit, the next date on Biscuit's calendar is{" "}
            <Span style={{ fontWeight: 700 }}>{formatLong(returnDate)}</Span>, when his next boosters come round —
            we will write to you before then.
          </Text>
        </Column>

        {/* Estimate. */}
        <Column style={{ apply: ["card"], gap: 14 }}>
          <Text style={{ apply: ["eyebrow"], color: palette.coralDeep }}>Estimate for the visit</Text>
          <Table style={{ cellPadding: [7, 0], rowBorder: { width: 1, style: "solid", color: token("colors.border") } }}>
            <TableRow header>
              <TableCell>Item</TableCell>
              <TableCell style={{ textAlign: "right" }}>Price</TableCell>
            </TableRow>
            {estimateLines.map((line) => (
              <TableRow key={line.label}>
                <TableCell>
                  {line.label}
                  <Span style={{ color: token("colors.muted") }}> · {line.detail}</Span>
                </TableCell>
                <TableCell style={{ textAlign: "right", fontWeight: 600 }}>{usd(line.amountCents)}</TableCell>
              </TableRow>
            ))}
            <TableRow footer>
              <TableCell style={{ fontWeight: 700 }}>Estimated total</TableCell>
              <TableCell style={{ textAlign: "right", fontWeight: 700 }}>{usd(estimateTotalCents)}</TableCell>
            </TableRow>
          </Table>
          <Text style={{ fontSize: 13.5, lineHeight: 1.55, color: token("colors.muted") }}>
            An estimate, not a bill — if anything else turns up during the exam, we will call you before going ahead.
          </Text>
        </Column>

        <Column style={{ gap: 10 }}>
          <Text style={{ apply: ["eyebrow"], color: palette.coralDeep }}>Before you come</Text>
          <Text style={{ fontSize: 15, lineHeight: 1.6 }}>{appointment.bringNote}</Text>
          <Text style={{ fontSize: 15, lineHeight: 1.6 }}>
            Need to move the visit? Reply to this email, call us at{" "}
            <Link href={clinic.phoneHref}>{clinic.phone}</Link>, or manage the booking online:
          </Text>
          <Button href={appointment.manageHref} variant="coral" style={{ alignSelf: "start" }}>
            Manage Biscuit's appointment
          </Button>
        </Column>

        <Text style={{ fontSize: 15, lineHeight: 1.6, color: token("colors.muted") }}>
          See you both soon — the {clinic.name} team
        </Text>

        <Divider />
        <ClinicFooter />
        <Text style={{ fontSize: 12, lineHeight: 1.6, color: token("colors.muted") }}>
          You are receiving this because {pet.name} has an appointment at {clinic.fullName} on {formatLong(visitDate)}.
        </Text>
      </Section>
    </Email>
  );
}
