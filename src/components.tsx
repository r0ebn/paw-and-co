/**
 * The passport's moving parts.
 *
 * Paw & Co. paperwork is styled as a pet passport, so the shared pieces
 * are passport pieces: a framed portrait of the patient, identity lines
 * set like the personal page of a passport, vaccine entries stamped
 * into a grid, and a due-date pill whose wording comes straight from
 * the schedule engine. The Email cannot draw Svg, so it borrows only
 * the text pieces (identity lines, pills, the clinic footer).
 */
import {
  Circle,
  Column,
  Ellipse,
  Line,
  Path,
  Polygon,
  Row,
  Span,
  Svg,
  Text,
  token,
} from "@hyper-elements/react";
import { clinic } from "./data";
import { palette } from "./theme";
import { formatShort, type ScheduledDose } from "./schedule";

/** A paw print drawn from ellipses: one pad, four toes. */
export function PawPrint({
  width = 44,
  height = 40,
  color = palette.coral,
}: {
  width?: number;
  height?: number;
  color?: string;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 44 40" title="Paw & Co. paw print.">
      <Ellipse cx={22} cy={28} rx={11} ry={8} style={{ fill: color }} />
      <Ellipse cx={6} cy={18} rx={4.4} ry={5.8} style={{ fill: color }} />
      <Ellipse cx={15} cy={9} rx={4.6} ry={6.2} style={{ fill: color }} />
      <Ellipse cx={29} cy={9} rx={4.6} ry={6.2} style={{ fill: color }} />
      <Ellipse cx={38} cy={18} rx={4.4} ry={5.8} style={{ fill: color }} />
    </Svg>
  );
}

/**
 * Biscuit, drawn from Svg shapes: two tall upright ears with pink
 * inners, a cream blaze widening into the muzzle, a coral collar with
 * a sage tag, a low cream chest and splayed hind paws — the corgi sit.
 */
export function Corgi({ width, height }: { width: number; height: number }) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 400 320"
      title="Biscuit, a red and white Pembroke Welsh corgi, sitting and smiling."
    >
      <Ellipse cx={200} cy={294} rx={152} ry={13} style={{ fill: palette.sageSoft }} />
      <Ellipse cx={200} cy={242} rx={108} ry={60} style={{ fill: palette.fur }} />
      <Ellipse cx={200} cy={250} rx={60} ry={50} style={{ fill: palette.furCream }} />
      <Ellipse cx={92} cy={290} rx={36} ry={13} style={{ fill: palette.furCream }} />
      <Ellipse cx={308} cy={290} rx={36} ry={13} style={{ fill: palette.furCream }} />
      <Line x1={84} y1={282} x2={84} y2={296} style={{ stroke: palette.furLight, strokeWidth: 2 }} />
      <Line x1={100} y1={282} x2={100} y2={296} style={{ stroke: palette.furLight, strokeWidth: 2 }} />
      <Line x1={300} y1={282} x2={300} y2={296} style={{ stroke: palette.furLight, strokeWidth: 2 }} />
      <Line x1={316} y1={282} x2={316} y2={296} style={{ stroke: palette.furLight, strokeWidth: 2 }} />
      <Ellipse cx={172} cy={290} rx={19} ry={11} style={{ fill: palette.furCream }} />
      <Ellipse cx={228} cy={290} rx={19} ry={11} style={{ fill: palette.furCream }} />
      <Polygon points="120,120 94,14 182,60" style={{ fill: palette.fur }} />
      <Polygon points="280,120 306,14 218,60" style={{ fill: palette.fur }} />
      <Polygon points="124,98 110,42 158,64" style={{ fill: palette.pink }} />
      <Polygon points="276,98 290,42 242,64" style={{ fill: palette.pink }} />
      <Ellipse cx={200} cy={138} rx={99} ry={80} style={{ fill: palette.fur }} />
      <Ellipse cx={200} cy={104} rx={23} ry={40} style={{ fill: palette.furCream }} />
      <Ellipse cx={200} cy={168} rx={60} ry={45} style={{ fill: palette.furCream }} />
      <Circle cx={156} cy={128} r={9.5} style={{ fill: palette.nose }} />
      <Circle cx={244} cy={128} r={9.5} style={{ fill: palette.nose }} />
      <Circle cx={159} cy={125} r={3.2} style={{ fill: palette.white }} />
      <Circle cx={247} cy={125} r={3.2} style={{ fill: palette.white }} />
      <Ellipse cx={200} cy={192} rx={12} ry={14} style={{ fill: palette.pink }} />
      <Ellipse cx={200} cy={160} rx={18} ry={12.5} style={{ fill: palette.nose }} />
      <Ellipse cx={194} cy={156} rx={6} ry={3.6} style={{ fill: palette.white, opacity: 0.5 }} />
      <Line x1={200} y1={172} x2={186} y2={184} style={{ stroke: palette.nose, strokeWidth: 3 }} />
      <Line x1={200} y1={172} x2={214} y2={184} style={{ stroke: palette.nose, strokeWidth: 3 }} />
      <Path d="M116,202 Q200,234 284,202 L284,220 Q200,252 116,220 Z" style={{ fill: palette.coral }} />
      <Circle cx={200} cy={240} r={11} style={{ fill: palette.sage, stroke: palette.cream, strokeWidth: 2.5 }} />
      <Circle cx={200} cy={240} r={3.4} style={{ fill: palette.cream }} />
    </Svg>
  );
}

/** The portrait page treatment: the corgi in a soft-sage frame with a caption strip. */
export function PassportPortrait({ width, caption }: { width: number; caption: string }) {
  const inner = width - 30; // padding 14 each side + the frame's border
  return (
    <Column
      style={{
        backgroundColor: palette.sageMist,
        border: { width: 1, style: "solid", color: palette.sageSoft },
        borderRadius: 14,
        padding: 14,
        gap: 10,
        alignItems: "center",
        width,
        flex: "none",
      }}
    >
      <Corgi width={inner} height={Math.round(inner * 0.8)} />
      <Text
        style={{
          fontFamily: token("fonts.heading"),
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: 1.8,
          textTransform: "uppercase",
          color: palette.sage,
          textAlign: "center",
        }}
      >
        {caption}
      </Text>
    </Column>
  );
}

/** One identity line, passport-style: a small label, then the entry. */
export function IdentityLine({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Row style={{ gap: 14, alignItems: "start" }}>
      <Text style={{ apply: ["metaLabel"], width: 108, flex: "none", padding: [3, 0, 0] }}>{label}</Text>
      <Column style={{ gap: 1 }}>
        <Text style={{ fontSize: 15.5, fontWeight: 600, lineHeight: 1.35 }}>{value}</Text>
        {sub ? <Text style={{ fontSize: 13, lineHeight: 1.4, color: token("colors.muted") }}>{sub}</Text> : null}
      </Column>
    </Row>
  );
}

/** The status pill for a scheduled dose; colour follows the engine's status. */
export function DuePill({ dose, light = false }: { dose: ScheduledDose; light?: boolean }) {
  const due = dose.status === "due-at-visit" || dose.status === "overdue";
  return (
    <Text
      style={{
        fontFamily: token("fonts.heading"),
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: 0.6,
        padding: [5, 11],
        borderRadius: 999,
        flex: "none",
        backgroundColor: due ? palette.coral : light ? palette.sageSoft : palette.sageMist,
        color: due ? palette.white : palette.sage,
      }}
    >
      {dose.statusLabel}
    </Text>
  );
}

/**
 * A vaccine entry stamped into the passport: name and batch on the
 * left, given → due on the right, the engine's verdict as a pill.
 * The dashed border is the stamp's perforated edge.
 */
export function VaccineStamp({ dose }: { dose: ScheduledDose }) {
  return (
    <Column
      style={{
        backgroundColor: palette.card,
        border: { width: 1.5, style: "dashed", color: dose.status === "current" ? palette.border : palette.coral },
        borderRadius: 12,
        padding: [16, 18],
        gap: 10,
      }}
    >
      <Row style={{ gap: 12, alignItems: "start" }}>
        <Column style={{ gap: 2 }}>
          <Text style={{ fontFamily: token("fonts.heading"), fontSize: 17, fontWeight: 800, lineHeight: 1.25, color: palette.sage }}>
            {dose.record.name}
          </Text>
          <Text style={{ fontSize: 12.5, color: token("colors.muted") }}>
            {dose.record.detail} · batch {dose.record.batch}
          </Text>
        </Column>
        <DuePill dose={dose} />
      </Row>
      <Row style={{ gap: 10, alignItems: "center" }}>
        <Text style={{ fontSize: 13.5, flex: "none" }}>
          Given <Span style={{ fontWeight: 700 }}>{formatShort(dose.given)}</Span>
        </Text>
        <Text style={{ fontSize: 13.5, color: palette.coralDeep, fontWeight: 800, flex: "none" }}>→</Text>
        <Text style={{ fontSize: 13.5, flex: "none" }}>
          Protects until <Span style={{ fontWeight: 700 }}>{formatShort(dose.due)}</Span>
        </Text>
      </Row>
    </Column>
  );
}

/** Clinic name and strapline, for letterheads and footers. */
export function ClinicMark({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Column style={{ gap: 3 }}>
      <Text
        style={{
          fontFamily: token("fonts.heading"),
          fontSize: compact ? 16 : 20,
          fontWeight: 900,
          letterSpacing: compact ? 1.4 : 2,
          lineHeight: 1,
          color: light ? palette.cream : palette.sage,
        }}
      >
        PAW &amp; CO.
      </Text>
      <Text
        style={{
          fontFamily: token("fonts.heading"),
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: compact ? 1.8 : 2.6,
          lineHeight: 1,
          color: light ? palette.sageSoft : palette.coral,
        }}
      >
        VETERINARY CLINIC
      </Text>
    </Column>
  );
}

/** Address and contact lines, for footers. */
export function ClinicFooter({ light = false }: { light?: boolean }) {
  return (
    <Column style={{ gap: 2 }}>
      <Text style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.5, color: light ? palette.cream : palette.sage }}>
        {clinic.fullName} · {clinic.tagline}
      </Text>
      <Text style={{ fontSize: 13, lineHeight: 1.5, color: light ? palette.sageSoft : token("colors.muted") }}>
        {clinic.addressLines.join(", ")} · {clinic.phone} · {clinic.email} · {clinic.hours}
      </Text>
    </Column>
  );
}
