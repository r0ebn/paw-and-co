/**
 * The pet passport (Page, 960px).
 *
 * Biscuit's page is laid out the way a passport is: a cover band with
 * the document's name and number, a personal page — portrait on the
 * left, identity lines on the right — then the visa pages, where each
 * vaccination sits as a stamped entry, and finally the itinerary the
 * schedule engine projects forward from the record.
 */
import {
  Button,
  Column,
  Divider,
  Grid,
  Heading,
  Page,
  Row,
  Section,
  Text,
  token,
} from "@hyper-elements/react";
import { appointment, careNotes, clinic, owner, pet } from "./data";
import { palette, pawTheme, webFonts } from "./theme";
import { ClinicFooter, IdentityLine, PassportPortrait, PawPrint, VaccineStamp } from "./components";
import {
  biscuitAge,
  birthDate,
  formatLong,
  formatShortWithWeekday,
  recheck,
  returnDate,
  schedule,
  visitDate,
} from "./schedule";

function ItineraryRow({ when, what, detail }: { when: string; what: string; detail: string }) {
  return (
    <Row style={{ gap: 18, alignItems: "start" }}>
      <Text
        style={{
          fontFamily: token("fonts.heading"),
          fontSize: 14,
          fontWeight: 800,
          color: palette.coralDeep,
          width: 148,
          flex: "none",
          lineHeight: 1.5,
        }}
      >
        {when}
      </Text>
      <Column style={{ gap: 1 }}>
        <Text style={{ fontSize: 15.5, fontWeight: 700, lineHeight: 1.35 }}>{what}</Text>
        <Text style={{ fontSize: 14, lineHeight: 1.5, color: token("colors.muted") }}>{detail}</Text>
      </Column>
    </Row>
  );
}

export default function PetPassport() {
  return (
    <Page
      width={960}
      theme={pawTheme}
      title={`${pet.name}'s Pet Passport — ${clinic.fullName}`}
      description={`${pet.name} the ${pet.breed}: identity, vaccination stamps and upcoming care at ${clinic.fullName}.`}
      lang="en"
      fonts={webFonts}
      style={{ gap: 0 }}
    >
      {/* The cover band. */}
      <Section
        tokens={{ colors: { background: palette.sage, foreground: palette.cream } }}
        style={{ backgroundColor: palette.sage, padding: [40, 40, 44], gap: 26, mobile: { padding: [30, 24, 34] } }}
      >
        <Row style={{ alignItems: "start" }}>
          <Column style={{ gap: 10 }}>
            <Text style={{ apply: ["eyebrow"], color: palette.sageSoft }}>Paw &amp; Co. Veterinary Clinic</Text>
            <Heading level={1} style={{ fontSize: 54, color: palette.cream, mobile: { fontSize: 38 } }}>
              Pet Passport
            </Heading>
            <Text style={{ fontSize: 18, lineHeight: 1.5, color: palette.sageSoft }}>
              The health record of {pet.name} — carried by {owner.fullName}.
            </Text>
          </Column>
          <PawPrint width={72} height={65} color={palette.coral} />
        </Row>
        <Row style={{ gap: 28 }}>
          <Column style={{ gap: 2 }}>
            <Text style={{ apply: ["metaLabel"], color: palette.sageSoft }}>Passport no. (microchip)</Text>
            <Text style={{ fontFamily: token("fonts.heading"), fontSize: 19, fontWeight: 800, color: palette.cream }}>
              {pet.microchip}
            </Text>
          </Column>
          <Column style={{ gap: 2 }}>
            <Text style={{ apply: ["metaLabel"], color: palette.sageSoft }}>Holder</Text>
            <Text style={{ fontFamily: token("fonts.heading"), fontSize: 19, fontWeight: 800, color: palette.cream }}>
              {pet.name}
            </Text>
          </Column>
          <Column style={{ gap: 2 }}>
            <Text style={{ apply: ["metaLabel"], color: palette.sageSoft }}>Issued by</Text>
            <Text style={{ fontFamily: token("fonts.heading"), fontSize: 19, fontWeight: 800, color: palette.cream }}>
              {clinic.name}
            </Text>
          </Column>
        </Row>
      </Section>

      {/* The personal page: portrait + identity. */}
      <Section style={{ padding: [36, 40, 0], mobile: { padding: [28, 24, 0] } }}>
        <Row style={{ gap: 28, alignItems: "start" }}>
          <PassportPortrait width={300} caption={`The holder · ${pet.name}`} />
          <Column style={{ gap: 13, padding: [6, 0, 0] }}>
            <Text style={{ apply: ["eyebrow"], color: palette.coralDeep }}>Personal page</Text>
            <IdentityLine label="Name" value={pet.name} />
            <IdentityLine label="Breed" value={pet.breed} sub={`${pet.species} · ${pet.sex}`} />
            <IdentityLine label="Born" value={formatLong(birthDate)} sub={`Age today: ${biscuitAge.label} (counted from his birthdate)`} />
            <IdentityLine label="Colour" value={pet.colour} />
            <IdentityLine label="Weight" value={`${pet.weightKg} kg`} sub={pet.weightNote} />
            <IdentityLine label="Temperament" value={pet.temperament} />
            <IdentityLine label="Allergies" value={pet.allergies} />
            <IdentityLine label="Kept by" value={owner.fullName} sub={`${owner.address} · ${owner.phone}`} />
            <IdentityLine label="Registered" value={pet.registeredWith} />
          </Column>
        </Row>
      </Section>

      {/* The visa pages: vaccination stamps. */}
      <Section style={{ padding: [36, 40, 0], mobile: { padding: [28, 24, 0] } }}>
        <Column style={{ gap: 16 }}>
          <Row style={{ alignItems: "center" }}>
            <Column style={{ gap: 4 }}>
              <Text style={{ apply: ["eyebrow"], color: palette.coralDeep }}>Visa pages</Text>
              <Heading level={2}>Vaccination stamps</Heading>
            </Column>
            <Text style={{ fontSize: 14, lineHeight: 1.5, color: token("colors.muted"), textAlign: "right", mobile: { textAlign: "left" } }}>
              Every “protects until” date is counted from the dose's given date and its validity — nothing here is
              typed in by hand.
            </Text>
          </Row>
          <Grid columns={2} style={{ gap: 18 }}>
            {schedule.map((dose) => (
              <VaccineStamp key={dose.record.name} dose={dose} />
            ))}
          </Grid>
        </Column>
      </Section>

      {/* The itinerary: what the engine projects forward. */}
      <Section style={{ padding: [36, 40, 0], mobile: { padding: [28, 24, 0] } }}>
        <Column style={{ apply: ["card"], backgroundColor: palette.cream, gap: 16 }}>
          <Text style={{ apply: ["eyebrow"], color: palette.coralDeep }}>Itinerary — what happens next</Text>
          <ItineraryRow
            when={formatShortWithWeekday(visitDate)}
            what={`${appointment.kind} with ${appointment.vetName}`}
            detail={`${appointment.time}, ${appointment.room}. The doses stamped “falling due” above are refreshed at this visit.`}
          />
          <Divider />
          <ItineraryRow
            when={formatShortWithWeekday(recheck)}
            what="Weigh-in & dental re-check"
            detail="Six months on from the visit: weight against the log, tartar against the notes."
          />
          <Divider />
          <ItineraryRow
            when={formatShortWithWeekday(returnDate)}
            what="Next boosters fall due"
            detail="The earliest run-out date left on the stamps above. We write before it — no need to count months yourself."
          />
          <Row style={{ gap: 14 }}>
            <Button href={appointment.manageHref} variant="coral" style={{ flex: "none" }}>
              Manage the {formatShortWithWeekday(visitDate)} visit
            </Button>
          </Row>
        </Column>
      </Section>

      {/* Keeper's notes. */}
      <Section style={{ padding: [32, 40, 44], gap: 24, mobile: { padding: [24, 24, 32] } }}>
        <Column style={{ gap: 14 }}>
          <Text style={{ apply: ["eyebrow"], color: palette.coralDeep }}>Keeper's notes</Text>
          <Grid columns={3} style={{ gap: 18 }}>
            {careNotes.map((note) => (
              <Column key={note.title} style={{ apply: ["card"], padding: 22, gap: 7 }}>
                <Text style={{ fontFamily: token("fonts.heading"), fontSize: 16.5, fontWeight: 800, color: palette.sage }}>
                  {note.title}
                </Text>
                <Text style={{ fontSize: 14, lineHeight: 1.6, color: token("colors.muted") }}>{note.body}</Text>
              </Column>
            ))}
          </Grid>
        </Column>
        <Divider />
        <ClinicFooter />
      </Section>
    </Page>
  );
}
