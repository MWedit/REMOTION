import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Img,
	OffthreadVideo,
	Sequence,
	interpolate,
	random,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {SANS} from '../troca/style';
import {W, W153, W154, W155, WBODY, WFALA} from './words';

export const LD_FPS = 25;
const sec = (s: number) => Math.round(s * LD_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const SERIF = 'Georgia, "Times New Roman", serif';
const YEL = '#FFD52E';
const RED = '#D7262B';
const STROKE = '0 0 2px #000, 0 4px 14px rgba(0,0,0,0.75)';

// ---------- captions ----------
type Chunk = {words: W[]; start: number; end: number};
const chunkify = (ws: W[]): Chunk[] => {
	const out: Chunk[] = [];
	let cur: W[] = [];
	const flush = () => {
		if (cur.length) out.push({words: cur, start: cur[0][1], end: cur[cur.length - 1][2]});
		cur = [];
	};
	ws.forEach((w, i) => {
		cur.push(w);
		const chars = cur.map((x) => x[0]).join(' ').length;
		const punct = /[.,:?!…]"?$/.test(w[0]);
		const next = ws[i + 1];
		const gap = next ? next[1] - w[2] : 1;
		if (punct || chars > 16 || cur.length >= 4 || gap > 0.35) flush();
	});
	flush();
	out.forEach((c, i) => {
		const n = out[i + 1];
		c.end = n ? Math.min(n.start, c.end + 0.4) : c.end + 0.4;
	});
	return out;
};

const Captions: React.FC<{words: W[]; top?: number}> = ({words, top = 1400}) => {
	const frame = useCurrentFrame();
	const t = frame / LD_FPS;
	const chunks = React.useMemo(() => chunkify(words), [words]);
	const c = chunks.find((x) => t >= x.start - 0.04 && t < x.end);
	if (!c) return null;
	const k = interpolate(t, [c.start - 0.04, c.start + 0.08], [0.88, 1], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 60,
				right: 60,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: '0 22px',
				transform: `scale(${k})`,
			}}
		>
			{c.words.map(([w, s], i) => {
				const active = t >= s - 0.02;
				return (
					<span
						key={i}
						style={{
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: 80,
							lineHeight: 1.12,
							textTransform: 'uppercase',
							color: active ? YEL : '#fff',
							WebkitTextStroke: '3px #000',
							paintOrder: 'stroke fill',
							textShadow: STROKE,
						}}
					>
						{w.replace(/[.,:…]+$/, '').replace(/,"$/, '"')}
					</span>
				);
			})}
		</div>
	);
};

// ---------- b-roll ----------
type Shot = {c: number; from: number; to: number; off?: number; zoom?: [number, number]; dark?: number};
const CLIP_LEN = 8;
const Broll: React.FC<{shots: Shot[]}> = ({shots}) => (
	<AbsoluteFill style={{background: '#000'}}>
		{shots.map((s, i) => {
			const dur = s.to - s.from;
			const off = s.off ?? 0;
			const avail = CLIP_LEN - off - 0.1;
			const rate = dur > avail ? avail / dur : 1;
			return (
				<Sequence key={i} from={sec(s.from)} durationInFrames={sec(s.to) - sec(s.from)}>
					<ShotView src={`lourdes/c${s.c}.mp4`} off={off} rate={rate} zoom={s.zoom} dark={s.dark} />
				</Sequence>
			);
		})}
	</AbsoluteFill>
);

const ShotView: React.FC<{src: string; off: number; rate: number; zoom?: [number, number]; dark?: number}> = ({
	src,
	off,
	rate,
	zoom = [1.03, 1.1],
	dark = 0,
}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const z = interpolate(frame, [0, durationInFrames], zoom, clamp);
	const fadeIn = interpolate(frame, [0, 4], [0.4, 0], clamp);
	return (
		<AbsoluteFill>
			<OffthreadVideo
				src={staticFile(src)}
				startFrom={Math.round(off * LD_FPS)}
				playbackRate={rate}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: 'contrast(1.06) saturate(0.92)'}}
			/>
			<AbsoluteFill style={{background: '#000', opacity: fadeIn + dark}} />
		</AbsoluteFill>
	);
};

// cinematic grade: vignette + warm/teal wash + bottom gradient for captions
const Grade: React.FC = () => (
	<>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,30,40,0.18) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%)'}} />
		<AbsoluteFill style={{boxShadow: 'inset 0 0 260px rgba(0,0,0,0.75)'}} />
	</>
);

// ---------- text pieces ----------
const usePop = (at: number, end?: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const a = spring({frame: frame - sec(at), fps, config: {damping: 14, stiffness: 170}});
	const o = end === undefined ? 1 : interpolate(frame, [sec(end) - 5, sec(end)], [1, 0], clamp);
	return {a, o, vis: frame >= sec(at) && (end === undefined || frame < sec(end))};
};

// white box + serif label (matches the reference video style)
const Label: React.FC<{text: React.ReactNode; at: number; end: number; top?: number; size?: number}> = ({
	text,
	at,
	end,
	top = 300,
	size = 54,
}) => {
	const {a, o, vis} = usePop(at, end);
	if (!vis) return null;
	return (
		<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o * Math.min(1, a * 1.4)}}>
			<div
				style={{
					transform: `translateY(${(1 - a) * 24}px)`,
					background: '#fff',
					color: '#111',
					fontFamily: SERIF,
					fontSize: size,
					padding: '14px 30px',
					borderRadius: 10,
					textAlign: 'center',
					maxWidth: 920,
					lineHeight: 1.18,
					boxShadow: '0 8px 26px rgba(0,0,0,0.35)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

const Warning: React.FC<{at: number; end: number; top?: number}> = ({at, end, top = 240}) => {
	const {a, o, vis} = usePop(at, end);
	if (!vis) return null;
	return (
		<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
			<div
				style={{
					transform: `scale(${0.7 + 0.3 * a})`,
					background: RED,
					color: '#fff',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 50,
					padding: '20px 34px',
					borderRadius: 16,
					textAlign: 'center',
					maxWidth: 940,
					lineHeight: 1.15,
					border: '4px solid #fff',
					boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
				}}
			>
				⚠ NÃO LARGUE O SEU TRATAMENTO POR CONTA PRÓPRIA
			</div>
		</div>
	);
};

const Stamp: React.FC<{at: number; end: number; text: string; top?: number}> = ({at, end, text, top = 820}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < sec(at) || frame >= sec(end)) return null;
	const a = spring({frame: frame - sec(at), fps, config: {damping: 11, stiffness: 220}});
	return (
		<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					transform: `rotate(-8deg) scale(${2.2 - 1.2 * a})`,
					opacity: Math.min(1, a * 1.5),
					color: RED,
					border: `10px solid ${RED}`,
					borderRadius: 18,
					padding: '6px 34px',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 130,
					background: 'rgba(255,255,255,0.9)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

// persistent reenactment tag, top-left corner
const EncTag: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			top: 60,
			left: 46,
			background: 'rgba(0,0,0,0.55)',
			color: '#fff',
			fontFamily: SANS,
			fontWeight: 700,
			fontSize: 34,
			letterSpacing: 2,
			padding: '8px 18px',
			borderRadius: 8,
			border: '2px solid rgba(255,255,255,0.6)',
		}}
	>
		ENCENAÇÃO
	</div>
);

const StoryTitle: React.FC<{at: number; end: number}> = ({at, end}) => (
	<Label at={at} end={end} top={150} size={46} text={<>A história da Dona Lourdes <i>(encenação)</i></>} />
);

// ---------- nerve animation ----------
const Sparks: React.FC<{x: number; y: number; t: number; n?: number; seed: string}> = ({x, y, t, n = 26, seed}) => (
	<g>
		{new Array(n).fill(0).map((_, i) => {
			const life = 0.55 + random(`${seed}l${i}`) * 0.5;
			const ph = ((t + random(`${seed}p${i}`) * life) % life) / life;
			const ang = -Math.PI / 2 + (random(`${seed}a${i}`) - 0.5) * 2.6;
			const sp = 220 + random(`${seed}s${i}`) * 380;
			const px = x + Math.cos(ang) * sp * ph;
			const py = y + Math.sin(ang) * sp * ph + 260 * ph * ph;
			const r = (1 - ph) * (7 + random(`${seed}r${i}`) * 9);
			return <circle key={i} cx={px} cy={py} r={r} fill={i % 3 ? '#FFC23A' : '#FFF3B0'} opacity={1 - ph} />;
		})}
	</g>
);

// body seconds, keyed to the narration
const NV = {
	at: 80.05,
	end: 94.6,
	sig: 81.2,
	cap: 83.8,
	fuelShow: [82.0, 88.0],
	fuel: [85.7, 87.4],
	wear: [87.9, 89.6],
	spark: 90.5,
	fio: [90.5, 92.9],
	burn: 92.95,
};

const NerveWire: React.FC = () => {
	const frame = useCurrentFrame();
	if (frame < sec(NV.at) || frame >= sec(NV.end)) return null;
	const t = frame / LD_FPS;
	const fin = interpolate(frame, [sec(NV.at), sec(NV.at) + 6, sec(NV.end) - 6, sec(NV.end)], [0, 1, 1, 0], clamp);
	const lbl = (s: number) => interpolate(t, [s, s + 0.25], [0, 1], clamp);
	const wear = interpolate(t, NV.wear, [0, 1], clamp);
	const fuel = interpolate(t, NV.fuel, [1, 0.08], clamp);
	const sparking = t >= NV.spark;
	const signalX = 120 + (((t - NV.at) * 520) % 900);
	const W0 = 90;
	const W1 = 990;
	const Y = 860;
	const segs = 18;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #1d2230 0%, #07080c 75%)', opacity: fin}}>
			<svg viewBox="0 0 1080 1920" style={{width: '100%', height: '100%'}}>
				<defs>
					<linearGradient id="lcu" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#ffcf8a" />
						<stop offset="0.5" stopColor="#d9823a" />
						<stop offset="1" stopColor="#8a4515" />
					</linearGradient>
					<linearGradient id="lsh" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#ff9e5e" />
						<stop offset="0.5" stopColor="#f06a1d" />
						<stop offset="1" stopColor="#9b3a07" />
					</linearGradient>
					<filter id="lglow">
						<feGaussianBlur stdDeviation="8" result="b" />
						<feMerge>
							<feMergeNode in="b" />
							<feMergeNode in="SourceGraphic" />
						</feMerge>
					</filter>
				</defs>
				<rect x={W0} y={Y - 26} width={W1 - W0} height={52} rx={26} fill="url(#lcu)" />
				{new Array(16).fill(0).map((_, i) => (
					<line key={i} x1={W0 + 20} x2={W1 - 20} y1={Y - 20 + i * 2.6} y2={Y - 20 + i * 2.6} stroke="rgba(90,40,5,0.25)" strokeWidth="1" />
				))}
				{new Array(segs).fill(0).map((_, i) => {
					const segW = (W1 - W0) / segs;
					const fromRight = (segs - 1 - i) / segs;
					const gone = interpolate(wear, [fromRight * 0.85, fromRight * 0.85 + 0.15], [0, 1], clamp);
					const g = i < 5 ? 0 : gone;
					return (
						<rect
							key={i}
							x={W0 + i * segW - 1}
							y={Y - 62 + g * 140}
							width={segW + 2}
							height={124 * (1 - g * 0.5)}
							rx={i === 0 ? 50 : 6}
							fill="url(#lsh)"
							opacity={1 - g}
							stroke="rgba(0,0,0,0.25)"
							strokeWidth={g > 0.05 ? 3 : 0}
						/>
					);
				})}
				{!sparking ? (
					<>
						<ellipse cx={signalX} cy={Y} rx={46} ry={20} fill="#7fe7ff" filter="url(#lglow)" opacity={0.95} />
						<ellipse cx={signalX - 70} cy={Y} rx={30} ry={12} fill="#7fe7ff" opacity={0.45} />
					</>
				) : null}
				{sparking ? (
					<>
						<Sparks x={720} y={Y - 20} t={t} n={40} seed="a" />
						<Sparks x={880} y={Y - 10} t={t + 0.3} n={40} seed="b" />
						<Sparks x={560} y={Y - 20} t={t + 0.6} n={16} seed="c" />
						<circle cx={800} cy={Y} r={60 + 20 * Math.sin(t * 30)} fill="#ffd36b" opacity={0.25} filter="url(#lglow)" />
					</>
				) : null}
				<g fontFamily={SANS} fontWeight={900} textAnchor="middle">
					<text x={540} y={520} fontSize={74} fill="#fff" opacity={lbl(NV.at + 0.2)}>
						SEU NERVO = UM FIO
					</text>
					<g opacity={lbl(NV.sig) * (1 - wear)}>
						<text x={540} y={1040} fontSize={50} fill="#7fe7ff">
							↑ SINAL POR DENTRO
						</text>
					</g>
					<g opacity={lbl(NV.cap) * (1 - wear)}>
						<text x={540} y={720} fontSize={56} fill="#ff9e5e">
							CAPA QUE PROTEGE ↓
						</text>
					</g>
				</g>
			</svg>
			{t >= NV.fuelShow[0] && t < NV.fuelShow[1] ? (
				<div
					style={{
						position: 'absolute',
						top: 1110,
						left: 140,
						right: 140,
						opacity: interpolate(t, [NV.fuelShow[0], NV.fuelShow[0] + 0.3, NV.fuelShow[1] - 0.4, NV.fuelShow[1]], [0, 1, 1, 0], clamp),
						fontFamily: SANS,
						color: '#fff',
						textAlign: 'center',
					}}
				>
					<div style={{fontWeight: 900, fontSize: 44, marginBottom: 14}}>NUTRIENTE DA CAPA</div>
					<div style={{height: 54, borderRadius: 27, border: '4px solid #fff', padding: 5}}>
						<div style={{height: '100%', width: `${fuel * 100}%`, borderRadius: 22, background: fuel > 0.4 ? '#3ad16a' : RED}} />
					</div>
				</div>
			) : null}
			{t >= NV.burn ? (
				<div
					style={{
						position: 'absolute',
						top: 1110,
						left: 0,
						right: 0,
						textAlign: 'center',
						fontFamily: SANS,
						fontWeight: 900,
						fontSize: 84,
						color: YEL,
						opacity: interpolate(t, [NV.burn, NV.burn + 0.2], [0, 1], clamp),
						textShadow: '0 0 24px rgba(255,140,0,0.8)',
					}}
				>
					🔥 QUEIMAÇÃO
				</div>
			) : null}
			{t >= NV.fio[0] && t < NV.fio[1] ? <Label text="Fio desencapado = faísca" at={NV.fio[0]} end={NV.fio[1]} top={1120} /> : null}
		</AbsoluteFill>
	);
};

const CtaButton: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {a, vis} = usePop(at);
	if (!vis) return null;
	const pulse = 1 + 0.05 * Math.sin((frame - sec(at)) / 3.2);
	const bob = Math.abs(Math.sin((frame - sec(at)) / 5)) * 22;
	return (
		<div style={{position: 'absolute', top: 1640, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div
				style={{
					transform: `scale(${a * pulse})`,
					background: '#1FB65A',
					color: '#fff',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 46,
					padding: '20px 42px',
					borderRadius: 60,
					boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
					border: '4px solid #fff',
				}}
			>
				▶ VER A APRESENTAÇÃO
			</div>
			<div style={{fontSize: 80, color: '#fff', transform: `translateY(${bob}px)`, textShadow: STROKE, lineHeight: 1}}>⬇</div>
		</div>
	);
};

// ---------- body ----------
export const BODY_LEN = 164.1;
const BODY_SHOTS: Shot[] = [
	{c: 1, from: 0, to: 4.4, off: 3.5},
	{c: 3, from: 4.4, to: 8.7, off: 3.5},
	{c: 10, from: 8.7, to: 14.2, off: 2.4},
	{c: 5, from: 14.2, to: 16.9, off: 5},
	{c: 6, from: 16.9, to: 22.6, off: 2.2},
	{c: 4, from: 22.6, to: 27.7, off: 0},
	{c: 1, from: 27.7, to: 30.9, off: 0},
	{c: 2, from: 30.9, to: 34.0, off: 0},
	{c: 4, from: 34.0, to: 37.6, off: 4.2},
	{c: 3, from: 37.6, to: 40.6, off: 0},
	{c: 5, from: 40.6, to: 43.2, off: 0},
	{c: 6, from: 43.2, to: 46.5, off: 0},
	{c: 10, from: 46.5, to: 48.9, off: 0},
	{c: 7, from: 48.9, to: 56.7, off: 2.5},
	{c: 9, from: 56.7, to: 59.6, off: 5},
	{c: 8, from: 59.6, to: 62.4, off: 0},
	{c: 9, from: 62.4, to: 67.0, off: 0},
	{c: 8, from: 67.0, to: 69.9, off: 4},
	{c: 5, from: 69.9, to: 72.0, off: 3},
	{c: 10, from: 72.0, to: 78.0, off: 2},
	{c: 2, from: 78.0, to: 80.2, off: 5, dark: 0.35},
	// 80.2 - 94.4 nerve animation covers the screen
	{c: 1, from: 94.4, to: 95.7, off: 6.5},
	{c: 9, from: 95.7, to: 99.8, off: 3.5, dark: 0.25},
	{c: 6, from: 99.8, to: 103.4, off: 4},
	{c: 3, from: 103.4, to: 112.3, off: 0, dark: 0.35},
	{c: 11, from: 112.3, to: 120.3, off: 0},
	{c: 12, from: 120.3, to: 127.5, off: 0},
	{c: 13, from: 127.5, to: 131.1, off: 4.9},
	{c: 14, from: 131.1, to: 135.5, off: 0},
	{c: 15, from: 135.5, to: 139.6, off: 0},
	{c: 16, from: 139.6, to: 145.0, off: 0},
	{c: 15, from: 145.0, to: 149.9, off: 4.1},
	{c: 14, from: 149.9, to: 154.3, off: 3.6},
	{c: 12, from: 154.3, to: 158.4, off: 3.5},
	{c: 16, from: 158.4, to: 161.2, off: 5.2},
];

const Still17: React.FC = () => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const z = interpolate(frame, [0, durationInFrames], [1.0, 1.06], clamp);
	return (
		<AbsoluteFill>
			<Img src={staticFile('lourdes/s17.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
		</AbsoluteFill>
	);
};

const Body: React.FC = () => (
	<AbsoluteFill>
		<Broll shots={BODY_SHOTS} />
		<Sequence from={sec(161.2)}>
			<Still17 />
		</Sequence>
		<NerveWire />
		<Grade />
		<Audio src={staticFile('lourdes/body.wav')} />
		{/* intro */}
		<Label text="Queimação · pontadas · choques" at={3.4} end={8.6} />
		<Label text="Salve e compartilhe este vídeo" at={8.75} end={16.9} />
		<Label text="Há quanto tempo você sente isso?" at={17.0} end={22.5} />
		{/* the story */}
		<StoryTitle at={22.6} end={30.8} />
		<Label text={<>“É da idade”</>} at={25.5} end={27.6} top={330} />
		<Label text="A filha passou a ajudar no banho" at={31.9} end={34.0} top={330} />
		<Label text="Formigamento no fim da tarde" at={35.4} end={37.6} />
		<Label text="Acordava de madrugada" at={38.0} end={40.6} />
		<Label text="O pé demorava a firmar" at={40.9} end={43.2} />
		<Label text="Deixou de ir à padaria" at={43.3} end={46.5} />
		<Label text={<>“Estou virando um peso”</>} at={52.8} end={56.6} />
		<Label text="Escalda-pés" at={59.6} end={62.3} />
		<Label text="Bolsa morna · chinelo · chá · travesseiro" at={62.4} end={66.9} />
		<Label text="Alívio de algumas horas" at={68.0} end={69.9} />
		<Label text="Nenhuma devolvia a firmeza" at={69.95} end={72.0} />
		<Label text={<>“Precisa ter paciência”</>} at={76.0} end={78.0} />
		<Label text="É da idade?" at={78.0} end={80.2} top={560} size={70} />
		<Stamp at={79.17} end={80.2} text="NÃO" />
		{/* medicine part */}
		<Label text="Remédio e complexo B não repõem o que falta" at={95.7} end={99.8} top={620} size={48} />
		<Warning at={96.0} end={99.8} />
		<Label text="Mais remédio · bloqueio · infiltração · cirurgia" at={104.3} end={109.6} top={620} size={48} />
		<Label text="Decisões do médico de cada um" at={109.6} end={112.3} top={620} size={48} />
		<Warning at={103.4} end={112.3} />
		{/* the trick */}
		<Label text={<>🌙 Truque noturno de <b>60 segundos</b></>} at={114.2} end={119.0} />
		<Label text="Dias 1–3: dormiu a noite inteira" at={122.6} end={127.5} />
		<Label text="2ª semana: pé firme de manhã" at={127.5} end={131.1} />
		<Label text="Voltou a ir ao banheiro sozinha" at={131.3} end={135.4} />
		<Label text="E à padaria" at={135.6} end={137.1} />
		<CtaButton at={137.1} />
		<Captions words={WBODY} />
	</AbsoluteFill>
);

// ---------- Lourdes's line (talking photo) ----------
export const FALA_LEN = 2.2;
const Fala: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<Img src={staticFile('lourdes/fala_last.png')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'}} />
		<OffthreadVideo src={staticFile('lourdes/fala.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		<Grade />
		<Captions words={WFALA} />
	</AbsoluteFill>
);

// ---------- hooks ----------
export const H153_LEN = 8.3;
const Hook153: React.FC = () => (
	<AbsoluteFill>
		<Broll
			shots={[
				{c: 4, from: 0, to: 4.2, off: 1},
				{c: 1, from: 4.2, to: 6.2, off: 1},
				{c: 2, from: 6.2, to: 8.3, off: 2},
			]}
		/>
		<Grade />
		<Audio src={staticFile('lourdes/h153.wav')} />
		<Label text={<>“É da idade”</>} at={0.25} end={1.9} top={330} size={70} />
		<StoryTitle at={1.85} end={8.3} />
		<Captions words={W153} />
	</AbsoluteFill>
);

export const H154_LEN = 10.8;
const Hook154: React.FC = () => (
	<AbsoluteFill>
		<Broll
			shots={[
				{c: 3, from: 0, to: 2.4, off: 1},
				{c: 1, from: 2.4, to: 4.1, off: 4.5},
				{c: 5, from: 4.1, to: 6.1, off: 1},
				{c: 11, from: 6.1, to: 8.8, off: 1},
				{c: 15, from: 8.8, to: 10.8, off: 0.5},
			]}
		/>
		<Grade />
		<Audio src={staticFile('lourdes/h154.wav')} />
		<Label text="Fibromialgia? Idade?" at={0.25} end={2.4} top={330} />
		<Stamp at={1.7} end={2.4} text="NÃO" top={600} />
		<Label text="Nervo sem combustível" at={4.5} end={6.1} top={330} />
		<Label text={<>🌙 Truque de 60 segundos antes de dormir</>} at={6.3} end={10.8} top={330} />
		<Label text={<>A história da Dona Lourdes <i>(encenação)</i></>} at={8.8} end={10.8} top={150} size={40} />
		<Captions words={W154} />
	</AbsoluteFill>
);

export const H155_LEN = 8.3;
const Hook155: React.FC = () => (
	<AbsoluteFill>
		<Broll
			shots={[
				{c: 11, from: 0, to: 4.1, off: 2},
				{c: 3, from: 4.1, to: 6.0, off: 2},
				{c: 16, from: 6.0, to: 8.3, off: 1},
			]}
		/>
		<Grade />
		<Audio src={staticFile('lourdes/h155.wav')} />
		<Label text={<>7 dias · truque noturno de <b>60s</b></>} at={0.3} end={4.1} top={330} />
		<StoryTitle at={6.0} end={8.3} />
		<Captions words={W155} />
	</AbsoluteFill>
);

// ---------- full versions ----------
const Full: React.FC<{hook: React.FC; hookLen: number}> = ({hook: Hook, hookLen}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<Sequence durationInFrames={sec(hookLen)}>
			<Hook />
		</Sequence>
		<Sequence from={sec(hookLen)} durationInFrames={sec(BODY_LEN)}>
			<Body />
		</Sequence>
		<Sequence from={sec(hookLen) + sec(BODY_LEN)} durationInFrames={sec(FALA_LEN)}>
			<Fala />
		</Sequence>
		<EncTag />
	</AbsoluteFill>
);

export const LourdesH153: React.FC = () => <Full hook={Hook153} hookLen={H153_LEN} />;
export const LourdesH154: React.FC = () => <Full hook={Hook154} hookLen={H154_LEN} />;
export const LourdesH155: React.FC = () => <Full hook={Hook155} hookLen={H155_LEN} />;
export const lourdesDuration = (hookLen: number) => sec(hookLen) + sec(BODY_LEN) + sec(FALA_LEN);
