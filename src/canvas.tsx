/**
 * Patient of the Month (Canvas, 1080 × 1080).
 *
 * A waiting-room poster as a social card: a coral rosette ribbon, the
 * holder's portrait large, and the two facts that earned the award —
 * his age, counted from his birthdate by the engine, and his weight
 * trend across the log. The month is the visit month, formatted from
 * the appointment date rather than typed.
 */
import { Canvas, Column, Heading, Row, Text, token } from "@hyper-elements/react";
import { clinic, pet, weightLog } from "./data";
import { palette, pawTheme } from "./theme";
import { Corgi, PawPrint } from "./components";
import { biscuitAge, formatLong, parseISO, visitDate } from "./schedule";

const MONTH_YEAR = formatLong(visitDate).split(" ").slice(1).join(" ");
const firstWeight = weightLog[0];
const lastWeight = weightLog[weightLog.length - 1];
const firstWeightWhen = formatLong(parseISO(firstWeight.date)).split(" ").slice(1).join(" ");

export default function PatientOfTheMonth() {
  return (
    <Canvas
      width={1080}
      height={1080}
      theme={pawTheme}
      title={`${pet.name} — Patient of the Month, ${MONTH_YEAR}, ${clinic.fullName}`}
      lang="en"
      style={{
        backgroundColor: palette.cream,
        color: palette.ink,
        padding: [64, 72],
        gap: 22,
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <Column style={{ gap: 16, alignItems: "center", textAlign: "center" }}>
        <Text style={{ apply: ["pill"], fontSize: 17, padding: [10, 22] }}>
          Patient of the Month · {MONTH_YEAR}
        </Text>
        <Heading level={1} style={{ fontSize: 92, lineHeight: 1.02, color: palette.sage }}>
          {pet.name}
        </Heading>
        <Text style={{ fontSize: 25, lineHeight: 1.4, color: palette.muted }}>
          {pet.breed} · {biscuitAge.label} old
        </Text>
      </Column>

      <Corgi width={560} height={448} />

      <Column style={{ gap: 14, alignItems: "center", textAlign: "center" }}>
        <Text style={{ fontSize: 23, lineHeight: 1.5, maxWidth: 780 }}>
          For bravery during bloodwork, exemplary treat manners — and a weight chart that goes the right way:{" "}
          {firstWeight.kg.toFixed(1)} kg down to {lastWeight.kg.toFixed(1)} kg since {firstWeightWhen}.
        </Text>
        <Row style={{ gap: 12, alignItems: "center", justifyContent: "center" }}>
          <PawPrint width={30} height={27} />
          <Text style={{ fontFamily: token("fonts.heading"), fontSize: 19, fontWeight: 800, letterSpacing: 1.6, color: palette.sage }}>
            {clinic.fullName.toUpperCase()}
          </Text>
          <PawPrint width={30} height={27} />
        </Row>
      </Column>
    </Canvas>
  );
}
