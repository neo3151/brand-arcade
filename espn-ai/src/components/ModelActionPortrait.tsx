import { useId } from 'react';
import type { JSX } from 'react';
import type { ActionPose } from '../data/modelPortraits';

interface ModelActionPortraitProps {
  pose: ActionPose;
  palette: { sky: string; accent: string; jersey: string; crowd: string };
  logoUrl: string;
  ovr?: number;
  className?: string;
}

// A limb segment rendered as a rounded-capsule stroke
const Bone = ({
  x1, y1, x2, y2, w, fill,
}: { x1: number; y1: number; x2: number; y2: number; w: number; fill: string }) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={fill} strokeWidth={w} strokeLinecap="round" />
);

const JOINT = '#1a2030';

// Figure palette: dark metal limbs, jersey torso, helmet in jersey color
const METAL = '#151a26';

interface FigureParts {
  torso: [number, number, number, number];
  shoulders?: [number, number, number, number];
  head: [number, number];         // cx, cy
  headR: number;
  visorDeg: number;               // facing direction for visor
  arms: [number, number, number, number, number][];
  legs: [number, number, number, number, number][];
  emblem: [number, number];       // chest emblem center
  number: [number, number];       // jersey number center
  orb?: [number, number];         // glowing ball position
}

const FIGURES: Record<ActionPose, FigureParts> = {
  // Quarterback: torso leaned back, right arm cocked with the ball, left arm pointing
  throw: {
    torso: [197, 222, 205, 314],
    shoulders: [176, 236, 228, 234],
    head: [192, 192],
    headR: 23,
    visorDeg: -12,
    arms: [
      [222, 240, 256, 196, 19],   // throwing upper arm
      [256, 196, 276, 158, 16],   // throwing forearm
      [176, 240, 140, 222, 19],   // guide arm
      [140, 222, 112, 238, 15],
    ],
    legs: [
      [204, 314, 232, 366, 26],   // plant leg forward
      [232, 366, 246, 428, 21],
      [200, 314, 166, 362, 26],   // trail leg
      [166, 362, 148, 424, 21],
    ],
    emblem: [201, 262],
    number: [202, 296],
    orb: [280, 142],
  },
  // Sprinter: leaned forward, arms pumping, knees driving
  sprint: {
    torso: [190, 212, 214, 296],
    shoulders: [172, 224, 216, 218],
    head: [180, 184],
    headR: 22,
    visorDeg: 8,
    arms: [
      [208, 226, 246, 248, 18],
      [246, 248, 268, 218, 14],
      [174, 230, 142, 262, 18],
      [142, 262, 134, 300, 14],
    ],
    legs: [
      [214, 296, 258, 326, 25],   // drive knee up
      [258, 326, 296, 356, 20],
      [208, 296, 172, 352, 25],   // trail leg extended
      [172, 352, 184, 416, 20],
    ],
    emblem: [203, 250],
    number: [208, 282],
  },
  // Dunk: airborne, arm extended high with the orb, legs tucked
  dunk: {
    torso: [198, 192, 204, 292],
    shoulders: [178, 202, 224, 200],
    head: [197, 162],
    headR: 22,
    visorDeg: -6,
    arms: [
      [220, 200, 240, 136, 18],   // rise arm
      [240, 136, 250, 90, 14],
      [180, 206, 152, 244, 18],   // trailing arm
      [152, 244, 138, 276, 14],
    ],
    legs: [
      [202, 292, 232, 336, 25],   // swinging leg
      [232, 336, 222, 396, 20],
      [200, 292, 172, 336, 25],   // tucked leg
      [172, 336, 168, 392, 20],
    ],
    emblem: [201, 240],
    number: [203, 272],
    orb: [254, 72],
  },
  // Lineman three-point stance: coiled, fist on the turf
  stance: {
    torso: [162, 238, 250, 252],
    head: [272, 232],
    headR: 22,
    visorDeg: 10,
    arms: [
      [228, 256, 230, 332, 19],   // planted arm
      [186, 248, 162, 300, 19],   // coiled arm
      [162, 300, 178, 336, 15],
    ],
    legs: [
      [162, 238, 138, 316, 27],   // drive leg back
      [138, 316, 146, 404, 22],
      [176, 242, 196, 318, 27],   // front leg loaded
      [196, 318, 214, 402, 22],
    ],
    emblem: [206, 245],
    number: [176, 243],
  },
};

export const ModelActionPortrait = ({
  pose,
  palette,
  logoUrl,
  ovr,
  className,
}: ModelActionPortraitProps) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const f = FIGURES[pose];

  // crowd bokeh rows
  const crowdRows: JSX.Element[] = [];
  [238, 258, 278].forEach((y, ri) => {
    for (let x = 12 + ri * 7; x < 400; x += 15) {
      crowdRows.push(
        <circle
          key={`c${ri}-${x}`}
          cx={x}
          cy={y + ((x * 7 + ri * 13) % 5)}
          r={2.2}
          fill={(x + ri) % 4 === 0 ? palette.crowd : '#ffffff'}
          opacity={0.16 + ((x + ri) % 3) * 0.05}
        />
      );
    }
  });

  // speed streaks
  const streaks = [60, 110, 168, 240, 300, 345].map((y, i) => (
    <rect
      key={`s${i}`}
      x={pose === 'dunk' ? 40 + i * 20 : -20 + i * 12}
      y={y}
      width={pose === 'dunk' ? 4 : 90 - i * 8}
      height={pose === 'dunk' ? 60 - i * 6 : 2.5}
      rx={1.5}
      fill={palette.accent}
      opacity={0.10 + (i % 3) * 0.05}
      transform={pose === 'dunk' ? `rotate(18 ${40 + i * 20} ${y})` : `rotate(-6 ${-20 + i * 12} ${y})`}
    />
  ));

  const player = (
    <g style={{ filter: `drop-shadow(0 0 14px ${palette.accent}55)` }}>
      {/* rim-light ghost */}
      <g opacity={0.35} transform="translate(3,-3)">
        <Bone x1={f.torso[0]} y1={f.torso[1]} x2={f.torso[2]} y2={f.torso[3]} w={56} fill={palette.accent} />
      </g>

      {/* legs */}
      {f.legs.map((l, i) => (
        <g key={`leg${i}`}>
          <Bone x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} w={l[4]} fill={i % 2 === 0 ? METAL : '#1c2230'} />
          <circle cx={l[0]} cy={l[1]} r={l[4] * 0.42} fill={JOINT} />
        </g>
      ))}

      {/* torso jersey */}
      <Bone x1={f.torso[0]} y1={f.torso[1]} x2={f.torso[2]} y2={f.torso[3]} w={56} fill={`url(#jg-${uid})`} />
      {f.shoulders && (
        <Bone x1={f.shoulders[0]} y1={f.shoulders[1]} x2={f.shoulders[2]} y2={f.shoulders[3]} w={28} fill={palette.jersey} />
      )}
      {/* shoulder joint caps */}
      <circle cx={f.shoulders ? f.shoulders[0] : f.torso[0]} cy={f.shoulders ? f.shoulders[1] : f.torso[1]} r={14} fill={palette.jersey} />
      <circle cx={f.shoulders ? f.shoulders[2] : f.torso[0]} cy={f.shoulders ? f.shoulders[3] : f.torso[1]} r={14} fill={palette.jersey} />

      {/* arms */}
      {f.arms.map((a, i) => (
        <g key={`arm${i}`}>
          <Bone x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]} w={a[4]} fill={i % 2 === 0 ? '#1c2230' : METAL} />
          <circle cx={a[0]} cy={a[1]} r={a[4] * 0.45} fill={JOINT} />
        </g>
      ))}

      {/* planted fist for stance */}
      {pose === 'stance' && <circle cx={230} cy={338} r={13} fill={METAL} />}

      {/* helmet head */}
      <circle cx={f.head[0]} cy={f.head[1]} r={f.headR} fill={palette.jersey} />
      <circle cx={f.head[0]} cy={f.head[1]} r={f.headR} fill="black" opacity={0.25} />
      {/* visor */}
      <rect
        x={f.head[0] - 4}
        y={f.head[1] - 8}
        width={f.headR + 6}
        height={9}
        rx={4.5}
        fill={palette.accent}
        opacity={0.9}
        transform={`rotate(${f.visorDeg} ${f.head[0]} ${f.head[1]})`}
      />
      {/* chin guard */}
      <rect x={f.head[0] - 2} y={f.head[1] + 8} width={12} height={6} rx={3} fill={METAL} />

      {/* chest emblem + jersey number */}
      <image href={logoUrl} x={f.emblem[0] - 14} y={f.emblem[1] - 14} width={28} height={28} />
      {ovr !== undefined && (
        <text
          x={f.number[0]}
          y={f.number[1]}
          textAnchor="middle"
          fill="#ffffff"
          fontSize={19}
          fontWeight={800}
          fontFamily="Oswald, sans-serif"
        >
          {ovr}
        </text>
      )}

      {/* glowing ball */}
      {f.orb && (
        <g>
          <circle cx={f.orb[0]} cy={f.orb[1]} r={22} fill={palette.accent} opacity={0.25} />
          <circle cx={f.orb[0]} cy={f.orb[1]} r={13} fill={palette.accent} />
          <circle cx={f.orb[0]} cy={f.orb[1]} r={13} fill="white" opacity={0.3} />
          <ellipse cx={f.orb[0]} cy={f.orb[1]} rx={13} ry={5} fill="none" stroke="#0a0c12" strokeWidth={1.6} transform={`rotate(-24 ${f.orb[0]} ${f.orb[1]})`} />
        </g>
      )}
    </g>
  );

  return (
    <svg viewBox="0 0 400 500" className={className} preserveAspectRatio="xMidYMid slice" role="img">
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.sky} />
          <stop offset="55%" stopColor="#0a0c14" />
          <stop offset="100%" stopColor="#05060a" />
        </linearGradient>
        <linearGradient id={`field-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0e1420" />
          <stop offset="100%" stopColor="#05070c" />
        </linearGradient>
        <linearGradient id={`jg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.jersey} />
          <stop offset="100%" stopColor={palette.jersey} stopOpacity={0.72} />
        </linearGradient>
        <radialGradient id={`vig-${uid}`} cx="0.5" cy="0.45" r="0.85">
          <stop offset="55%" stopColor="black" stopOpacity={0} />
          <stop offset="100%" stopColor="black" stopOpacity={0.55} />
        </radialGradient>
      </defs>

      {/* night sky */}
      <rect width="400" height="500" fill={`url(#sky-${uid})`} />

      {/* floodlight cones */}
      <polygon points="34,-10 150,300 186,300 74,-10" fill="white" opacity={0.05} />
      <polygon points="366,-10 250,300 214,300 326,-10" fill="white" opacity={0.05} />
      <ellipse cx="52" cy="16" rx="46" ry="14" fill="white" opacity={0.14} />
      <ellipse cx="348" cy="16" rx="46" ry="14" fill="white" opacity={0.14} />

      {/* crowd bokeh band */}
      <rect x="0" y="226" width="400" height="66" fill="#080a12" opacity={0.85} />
      {crowdRows}
      <rect x="0" y="290" width="400" height="6" fill={palette.crowd} opacity={0.35} />

      {/* turf */}
      <rect x="0" y="296" width="400" height="204" fill={`url(#field-${uid})`} />
      {/* yard lines in perspective */}
      <line x1="0" y1="330" x2="400" y2="322" stroke="white" strokeWidth={1} opacity={0.08} />
      <line x1="0" y1="372" x2="400" y2="358" stroke="white" strokeWidth={1.4} opacity={0.10} />
      <line x1="0" y1="428" x2="400" y2="406" stroke="white" strokeWidth={1.8} opacity={0.12} />
      {/* circuit hash marks */}
      {[-60, 140, 340].map((x, i) => (
        <path key={`h${i}`} d={`M${x} ${420 - i * 6} l40 -3 M${x + 60} ${470 - i * 4} l50 -4`} stroke={palette.accent} strokeWidth={1.4} opacity={0.25} fill="none" />
      ))}

      {/* speed streaks */}
      {streaks}

      {/* ground shadow */}
      <ellipse cx={200} cy={pose === 'dunk' ? 450 : 434} rx={96} ry={13} fill="black" opacity={0.55} />

      {/* the athlete */}
      {player}

      {/* vignette + bottom fade for nameplate blend */}
      <rect width="400" height="500" fill={`url(#vig-${uid})`} />
      <linearGradient id={`fade-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0c0d13" stopOpacity={0} />
        <stop offset="100%" stopColor="#0c0d13" stopOpacity={0.9} />
      </linearGradient>
      <rect x="0" y="420" width="400" height="80" fill={`url(#fade-${uid})`} />
    </svg>
  );
};
