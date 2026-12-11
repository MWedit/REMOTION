import React from 'react';
import {
	AbsoluteFill,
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
import {W, W147, W148, W149, WBODY} from './words';

// HeyGen renders at 25 fps; keep the comp at the same rate.
export const MT_FPS = 25;
const sec = (s: number) => Math.round(s * MT_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const RED = '#E5262B';
const YEL = '#FFD52E';
const STROKE = '0 0 2px #000, 0 4px 14px rgba(0,0,0,0.75)';

// ---------- captions (word timed, 2-4 words per line) ----------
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
		const punct = /[.,:?!…]$/.test(w[0]);
		const next = ws[i + 1];
		const gap = next ? next[1] - w[2] : 1;
		if (punct || chars > 16 || cur.length >= 4 || gap > 0.35) flush();
	});
	flush();
	// hold each chunk until the next one starts (max +0.4 s)
	out.forEach((c, i) => {
		const n = out[i + 1];
		c.end = n ? Math.min(n.start, c.end + 0.4) : c.end + 0.4;
	});
	return out;
};

const Captions: React.FC<{words: W[]; top?: number}> = ({words, top = 1430}) => {
	const frame = useCurrentFrame();
	const t = frame / MT_FPS;
	const chunks = React.useMemo(() => chunkify(words), [words]);
	const c = chunks.find((x) => t >= x.start - 0.04 && t < x.end);
	if (!c) return null;
	const k = interpolate(t, [c.start - 0.04, c.start + 0.08], [0.86, 1], clamp);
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
							fontSize: 84,
							lineHeight: 1.12,
							textTransform: 'uppercase',
							color: active ? YEL : '#fff',
							WebkitTextStroke: '3px #000',
							paintOrder: 'stroke fill',
							textShadow: STROKE,
						}}
					>
						{w.replace(/[.,:…]+$/, '')}
					</span>
				);
			})}
		</div>
	);
};

// ---------- building blocks ----------
const usePop = (at: number, end?: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const a = spring({frame: frame - sec(at), fps, config: {damping: 13, stiffness: 180}});
	const o = end === undefined ? 1 : interpolate(frame, [sec(end) - 5, sec(end)], [1, 0], clamp);
	return {a, o, vis: frame >= sec(at) && (end === undefined || frame < sec(end))};
};

const Banner: React.FC<{text: string; at: number; end: number; top?: number; color?: string}> = ({
	text,
	at,
	end,
	top = 150,
	color = RED,
}) => {
	const {a, o, vis} = usePop(at, end);
	if (!vis) return null;
	return (
		<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
			<div
				style={{
					transform: `scale(${0.6 + 0.4 * a})`,
					background: color,
					color: '#fff',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 52,
					padding: '18px 34px',
					borderRadius: 18,
					textTransform: 'uppercase',
					textAlign: 'center',
					maxWidth: 940,
					lineHeight: 1.12,
					boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
					border: '4px solid rgba(255,255,255,0.9)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

const Stamp: React.FC<{at: number; text?: string; size?: number; rot?: number}> = ({
	at,
	text = 'ERRADO',
	size = 150,
	rot = -12,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < sec(at)) return null;
	const a = spring({frame: frame - sec(at), fps, config: {damping: 11, stiffness: 220}});
	const sc = interpolate(a, [0, 1], [2.6, 1]);
	const shake = frame - sec(at) < 6 ? Math.sin(frame * 2.3) * 8 : 0;
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				transform: `translateX(${shake}px)`,
			}}
		>
			<div
				style={{
					transform: `rotate(${rot}deg) scale(${sc})`,
					opacity: Math.min(1, a * 1.6),
					border: `14px solid ${RED}`,
					borderRadius: 22,
					padding: '6px 40px',
					color: RED,
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: size,
					letterSpacing: 6,
					background: 'rgba(255,255,255,0.82)',
					boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

// Full screen photo cut-away with slow push-in
const Cutaway: React.FC<{
	src: string;
	at: number;
	end: number;
	label?: string;
	children?: React.ReactNode;
	zoom?: [number, number];
}> = ({src, at, end, label, children, zoom = [1.05, 1.18]}) => {
	const frame = useCurrentFrame();
	if (frame < sec(at) || frame >= sec(end)) return null;
	const p = interpolate(frame, [sec(at), sec(end)], [0, 1], clamp);
	const z = zoom[0] + (zoom[1] - zoom[0]) * p;
	const fin = interpolate(frame, [sec(at), sec(at) + 4], [0, 1], clamp);
	return (
		<AbsoluteFill style={{background: '#000', opacity: fin}}>
			<AbsoluteFill style={{transform: `scale(${z})`}}>
				<Img src={staticFile(`mitos/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
			<AbsoluteFill
				style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.65) 100%)'}}
			/>
			{label ? <Banner text={label} at={at} end={end + 1} top={170} color="#111" /> : null}
			{children}
		</AbsoluteFill>
	);
};

// Small picture cards that pop on the presenter's chest
const MiniCard: React.FC<{src: string; label: string; at: number; end: number; x: number; crossAt?: number}> = ({
	src,
	label,
	at,
	end,
	x,
	crossAt,
}) => {
	const frame = useCurrentFrame();
	const {a, o, vis} = usePop(at, end);
	if (!vis) return null;
	const cross = crossAt !== undefined ? interpolate(frame, [sec(crossAt), sec(crossAt) + 6], [0, 1], clamp) : 0;
	return (
		<div
			style={{
				position: 'absolute',
				top: 1010,
				left: x,
				width: 300,
				opacity: o,
				transform: `translateY(${(1 - a) * 120}px) scale(${0.7 + 0.3 * a})`,
			}}
		>
			<div style={{position: 'relative', borderRadius: 22, overflow: 'hidden', border: '6px solid #fff', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>
				<Img src={staticFile(`mitos/${src}`)} style={{width: '100%', height: 260, objectFit: 'cover', display: 'block'}} />
				{cross > 0 ? (
					<svg viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
						<line x1="10" y1="10" x2={10 + 80 * cross} y2={10 + 80 * cross} stroke={RED} strokeWidth="10" strokeLinecap="round" />
						<line x1="90" y1="10" x2={90 - 80 * cross} y2={10 + 80 * cross} stroke={RED} strokeWidth="10" strokeLinecap="round" />
					</svg>
				) : null}
			</div>
			<div
				style={{
					marginTop: 10,
					textAlign: 'center',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 38,
					color: '#fff',
					textTransform: 'uppercase',
					textShadow: STROKE,
					WebkitTextStroke: '2px #000',
					paintOrder: 'stroke fill',
				}}
			>
				{label}
			</div>
		</div>
	);
};

const Panel: React.FC<{at: number; end: number; top?: number; children: React.ReactNode; bg?: string}> = ({
	at,
	end,
	top = 1020,
	children,
	bg = 'rgba(15,15,18,0.86)',
}) => {
	const {a, o, vis} = usePop(at, end);
	if (!vis) return null;
	return (
		<div style={{position: 'absolute', top, left: 70, right: 70, opacity: o, transform: `translateY(${(1 - a) * 90}px)`}}>
			<div
				style={{
					background: bg,
					borderRadius: 26,
					padding: '26px 34px',
					border: '3px solid rgba(255,255,255,0.25)',
					boxShadow: '0 14px 40px rgba(0,0,0,0.5)',
					fontFamily: SANS,
					color: '#fff',
				}}
			>
				{children}
			</div>
		</div>
	);
};

const ListRow: React.FC<{n: number; text: string; at: number; crossAt?: number}> = ({n, text, at, crossAt}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [sec(at), sec(at) + 6], [0, 1], clamp);
	const cross = crossAt !== undefined ? interpolate(frame, [sec(crossAt), sec(crossAt) + 7], [0, 1], clamp) : 0;
	return (
		<div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: o, margin: '8px 0', transform: `translateX(${(1 - o) * -40}px)`}}>
			<div
				style={{
					width: 64,
					height: 64,
					borderRadius: 32,
					background: RED,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontWeight: 900,
					fontSize: 40,
				}}
			>
				{n}
			</div>
			<div style={{position: 'relative', fontWeight: 800, fontSize: 52, textTransform: 'uppercase'}}>
				{text}
				<div style={{position: 'absolute', left: -6, top: '52%', height: 8, width: `${cross * 104}%`, background: RED, borderRadius: 4}} />
			</div>
		</div>
	);
};

// ---------- nerve = electric wire (SVG animation) ----------
const Sparks: React.FC<{x: number; y: number; t: number; n?: number; seed: string}> = ({x, y, t, n = 26, seed}) => {
	return (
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
};

const NerveWire: React.FC<{at: number; end: number}> = ({at, end}) => {
	const frame = useCurrentFrame();
	if (frame < sec(at) || frame >= sec(end)) return null;
	const t = frame / MT_FPS; // absolute seconds in the body timeline
	const fin = interpolate(frame, [sec(at), sec(at) + 6], [0, 1], clamp);
	const lbl = (s: number) => interpolate(t, [s, s + 0.25], [0, 1], clamp);
	// sheath wear: starts at "a capa vai gastando" (59.6) and is gone by 61.4
	const wear = interpolate(t, [59.6, 61.4], [0, 1], clamp);
	const fuel = interpolate(t, [56.4, 58.9], [1, 0.08], clamp);
	const sparking = t >= 61.5;
	const signalX = 120 + (((t - at) * 520) % 900);
	const W0 = 90;
	const W1 = 990;
	const Y = 900;
	// sheath segments erode from the right side, chunk by chunk
	const segs = 18;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #1d2230 0%, #07080c 75%)', opacity: fin}}>
			<svg viewBox="0 0 1080 1920" style={{width: '100%', height: '100%'}}>
				<defs>
					<linearGradient id="cu" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#ffcf8a" />
						<stop offset="0.5" stopColor="#d9823a" />
						<stop offset="1" stopColor="#8a4515" />
					</linearGradient>
					<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#ff9e5e" />
						<stop offset="0.5" stopColor="#f06a1d" />
						<stop offset="1" stopColor="#9b3a07" />
					</linearGradient>
					<filter id="glow">
						<feGaussianBlur stdDeviation="8" result="b" />
						<feMerge>
							<feMergeNode in="b" />
							<feMergeNode in="SourceGraphic" />
						</feMerge>
					</filter>
				</defs>
				{/* copper core */}
				<rect x={W0} y={Y - 26} width={W1 - W0} height={52} rx={26} fill="url(#cu)" />
				{new Array(16).fill(0).map((_, i) => (
					<line key={i} x1={W0 + 20} x2={W1 - 20} y1={Y - 20 + i * 2.6} y2={Y - 20 + i * 2.6} stroke="rgba(90,40,5,0.25)" strokeWidth="1" />
				))}
				{/* sheath */}
				{new Array(segs).fill(0).map((_, i) => {
					const segW = (W1 - W0) / segs;
					const fromRight = (segs - 1 - i) / segs; // 0 = rightmost
					const gone = interpolate(wear, [fromRight * 0.85, fromRight * 0.85 + 0.15], [0, 1], clamp);
					const keep = i < 5; // left part survives
					const g = keep ? 0 : gone;
					const dy = g * 140;
					return (
						<rect
							key={i}
							x={W0 + i * segW - 1}
							y={Y - 62 + dy}
							width={segW + 2}
							height={124 * (1 - g * 0.5)}
							rx={i === 0 ? 50 : 6}
							fill="url(#sh)"
							opacity={1 - g}
							stroke="rgba(0,0,0,0.25)"
							strokeWidth={g > 0.05 ? 3 : 0}
						/>
					);
				})}
				{/* signal pulse travelling inside the wire */}
				{t < 61.5 ? (
					<>
						<ellipse cx={signalX} cy={Y} rx={46} ry={20} fill="#7fe7ff" filter="url(#glow)" opacity={0.95} />
						<ellipse cx={signalX - 70} cy={Y} rx={30} ry={12} fill="#7fe7ff" opacity={0.45} />
					</>
				) : null}
				{sparking ? (
					<>
						<Sparks x={720} y={Y - 20} t={t} n={40} seed="a" />
						<Sparks x={880} y={Y - 10} t={t + 0.3} n={40} seed="b" />
						<Sparks x={560} y={Y - 20} t={t + 0.6} n={16} seed="c" />
						<circle cx={800} cy={Y} r={60 + 20 * Math.sin(t * 30)} fill="#ffd36b" opacity={0.25} filter="url(#glow)" />
					</>
				) : null}
				{/* labels */}
				<g fontFamily={SANS} fontWeight={900} textAnchor="middle">
					<text x={540} y={560} fontSize={74} fill="#fff" opacity={lbl(at + 0.2)}>
						SEU NERVO = UM FIO
					</text>
					<g opacity={lbl(50.6) * (1 - wear)}>
						<text x={540} y={1080} fontSize={50} fill="#7fe7ff">
							↑ SINAL POR DENTRO
						</text>
					</g>
					<g opacity={lbl(52.6) * (1 - wear)}>
						<text x={540} y={760} fontSize={56} fill="#ff9e5e">
							CAPA QUE PROTEGE ↓
						</text>
					</g>
				</g>
			</svg>
			{/* fuel gauge */}
			{t >= 55.6 && t < 61.6 ? (
				<div
					style={{
						position: 'absolute',
						top: 1130,
						left: 140,
						right: 140,
						opacity: interpolate(t, [55.6, 55.9, 61.2, 61.6], [0, 1, 1, 0], clamp),
						fontFamily: SANS,
						color: '#fff',
						textAlign: 'center',
					}}
				>
					<div style={{fontWeight: 900, fontSize: 46, marginBottom: 14}}>COMBUSTÍVEL DO NERVO</div>
					<div style={{height: 54, borderRadius: 27, border: '4px solid #fff', padding: 5}}>
						<div
							style={{
								height: '100%',
								width: `${fuel * 100}%`,
								borderRadius: 22,
								background: fuel > 0.4 ? '#3ad16a' : RED,
							}}
						/>
					</div>
				</div>
			) : null}
			{/* burn words */}
			{[
				['QUEIMAÇÃO', 64.39, 230],
				['FORMIGAMENTO', 64.95, 350],
				['AGULHADA', 65.6, 470],
			].map(([w, s, y]) => {
				const k = interpolate(t, [s as number, (s as number) + 0.2], [0, 1], clamp);
				return (
					<div
						key={w as string}
						style={{
							position: 'absolute',
							top: 1010 + ((y as number) - 230) * 0.85,
							left: 0,
							right: 0,
							textAlign: 'center',
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: 78,
							color: YEL,
							opacity: k,
							transform: `scale(${0.6 + 0.4 * k})`,
							textShadow: '0 0 24px rgba(255,140,0,0.8)',
						}}
					>
						🔥 {w as string}
					</div>
				);
			})}
			{t >= 61.0 && t < 64.2 ? <Banner text="Fio desencapado = faísca" at={61.0} end={64.2} top={1150} /> : null}
		</AbsoluteFill>
	);
};

// ---------- presenter clip ----------
const Presenter: React.FC<{src: string}> = ({src}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<OffthreadVideo src={staticFile(`mitos/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
	</AbsoluteFill>
);

const TitleTop: React.FC<{at: number; end: number}> = ({at, end}) => (
	<Banner text="Os 3 conselhos que não chegam no nervo" at={at} end={end} top={120} />
);

// ---------- hooks ----------
export const H147_LEN = 10.4;
const Hook147: React.FC = () => (
	<AbsoluteFill>
		<Presenter src="h147.mp4" />
		<Panel at={0.2} end={2.75} top={1060}>
			<div style={{fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.15}}>
				TOMA GABAPENTINA
				<br />E O PÉ <span style={{color: YEL}}>CONTINUA QUEIMANDO?</span>
			</div>
		</Panel>
		<MiniCard src="i_along.png" label="Alongamento" at={2.9} end={10.4} x={40} crossAt={7.98} />
		<MiniCard src="i_caps.png" label="Complexo B" at={4.18} end={10.4} x={390} crossAt={8.1} />
		<MiniCard src="i_meia.png" label="Meia" at={5.55} end={10.4} x={740} crossAt={8.22} />
		<Banner text="Os 3 mitos dos gurus" at={7.5} end={10.4} top={140} />
		<Captions words={W147} />
	</AbsoluteFill>
);

export const H148_LEN = 8.2;
const Hook148: React.FC = () => (
	<AbsoluteFill>
		<Presenter src="h148.mp4" />
		<Panel at={0.9} end={2.6} top={1080}>
			<div style={{fontSize: 60, fontWeight: 900, textAlign: 'center'}}>
				A DOSE DO REMÉDIO? <span style={{color: RED}}>✕</span>
			</div>
		</Panel>
		<Cutaway src="i_fio.png" at={2.95} end={5.75} label="A capa que protege o nervo" zoom={[1.1, 1.3]} />
		<Banner text="Ninguém te contou" at={6.0} end={8.2} top={140} />
		<Captions words={W148} />
	</AbsoluteFill>
);

export const H149_LEN = 8.3;
const Hook149: React.FC = () => (
	<AbsoluteFill>
		<Presenter src="h149.mp4" />
		<MiniCard src="i_along.png" label="Alongar o pé" at={2.6} end={5.0} x={120} />
		<MiniCard src="i_meia.png" label="Meia" at={3.7} end={5.0} x={660} />
		<Banner text="O conselho dos gurus" at={0.4} end={5.0} top={140} color="#111" />
		<Banner text="⚠ Pare com isso agora" at={6.6} end={8.3} top={140} />
		<Captions words={W149} />
	</AbsoluteFill>
);

// ---------- body ----------
export const BODY_LEN = 126.6;
const Body: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / MT_FPS;
	return (
		<AbsoluteFill>
			<Presenter src="body.mp4" />
			{/* the three tips */}
			<TitleTop at={8.6} end={13.0} />
			<Panel at={9.6} end={13.0} top={1000}>
				<ListRow n={1} text="Alongar o pé" at={9.7} />
				<ListRow n={2} text="Complexo B" at={10.1} />
				<ListRow n={3} text="Meia de compressão" at={10.5} />
			</Panel>
			<Cutaway src="i_along.png" at={13.0} end={20.75} label="Mito 1 · Alongar o pé">
				<Stamp at={15.19} />
				{t >= 17.9 ? <Banner text="A queimação nasce no nervo" at={17.9} end={20.75} top={1180} color="#111" /> : null}
			</Cutaway>
			<Cutaway src="i_caps.png" at={20.75} end={27.2} label="Mito 2 · Complexo B">
				<Stamp at={22.26} />
				{t >= 24.0 ? <Banner text="Não repõe o que falta no nervo" at={24.0} end={27.2} top={1180} color="#111" /> : null}
			</Cutaway>
			<Cutaway src="i_meia.png" at={27.2} end={33.6} label="Mito 3 · Meia de compressão">
				<Stamp at={29.02} />
				{t >= 30.6 ? <Banner text="Aperta por fora · o fogo vem de dentro" at={30.6} end={33.6} top={1180} color="#111" /> : null}
			</Cutaway>
			{/* recap: all three crossed out */}
			<TitleTop at={33.6} end={38.5} />
			<Panel at={33.7} end={38.5} top={1000}>
				<ListRow n={1} text="Alongar o pé" at={33.7} crossAt={34.0} />
				<ListRow n={2} text="Complexo B" at={33.7} crossAt={34.3} />
				<ListRow n={3} text="Meia de compressão" at={33.7} crossAt={34.6} />
			</Panel>
			<Banner text="Falta uma peça nessa conta" at={45.6} end={49.3} top={140} color="#111" />
			{/* nerve as an electric wire */}
			<NerveWire at={49.35} end={66.9} />
			<Panel at={67.2} end={69.9} top={1060}>
				<div style={{fontSize: 54, fontWeight: 900, textAlign: 'center'}}>
					REMÉDIO = <span style={{color: '#7fe7ff'}}>ALIVIA O SINAL</span>
				</div>
			</Panel>
			<Cutaway src="i_lamp.png" at={69.9} end={76.4} label="Complexo B = trocar a lâmpada" zoom={[1.05, 1.2]}>
				{t >= 72.0 ? <Banner text="Mas o fio continua desencapado" at={72.0} end={76.4} top={1180} /> : null}
			</Cutaway>
			<Panel at={78.2} end={90.0} top={1000}>
				<div style={{fontSize: 46, fontWeight: 900, textAlign: 'center', lineHeight: 1.3}}>
					ACUPUNTURA · MASSAGEADOR · SAPATO ORTOPÉDICO
				</div>
				<div style={{fontSize: 40, fontWeight: 700, textAlign: 'center', marginTop: 10, color: YEL}}>
					alívio de algumas horas
				</div>
			</Panel>
			<Banner text="Não mexem no que falta lá dentro" at={86.8} end={91.3} top={140} color="#111" />
			<Banner text="Cirurgia: última saída · decisão do médico" at={91.4} end={97.0} top={140} color="#111" />
			<Panel at={101.9} end={111.8} top={1020}>
				<div style={{fontSize: 52, fontWeight: 900, textAlign: 'center'}}>
					🌙 TRUQUE NOTURNO DE <span style={{color: YEL}}>60 SEGUNDOS</span>
				</div>
				<div style={{fontSize: 38, fontWeight: 700, textAlign: 'center', marginTop: 10}}>dá pra fazer em casa</div>
			</Panel>
			<Panel at={111.9} end={116.0} top={1020} bg="rgba(160,20,24,0.92)">
				<div style={{fontSize: 46, fontWeight: 900, textAlign: 'center', lineHeight: 1.2}}>
					⚠ NÃO MEXA NO SEU REMÉDIO SEM FALAR COM O SEU MÉDICO
				</div>
			</Panel>
			<CtaButton at={116.0} />
			<Captions words={WBODY} />
		</AbsoluteFill>
	);
};

const CtaButton: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {a, vis} = usePop(at);
	if (!vis) return null;
	const pulse = 1 + 0.05 * Math.sin((frame - sec(at)) / 3.2);
	const bob = Math.abs(Math.sin((frame - sec(at)) / 5)) * 26;
	return (
		<div style={{position: 'absolute', top: 1660, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div
				style={{
					transform: `scale(${a * pulse})`,
					background: '#1FB65A',
					color: '#fff',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 50,
					padding: '22px 46px',
					borderRadius: 60,
					boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
					border: '4px solid #fff',
				}}
			>
				▶ VER O VÍDEO DO TRUQUE
			</div>
			<div style={{fontSize: 90, color: '#fff', transform: `translateY(${bob}px)`, textShadow: STROKE, lineHeight: 1}}>⬇</div>
		</div>
	);
};

// ---------- full versions ----------
const Full: React.FC<{hook: React.FC; hookLen: number}> = ({hook: Hook, hookLen}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<Sequence durationInFrames={sec(hookLen)}>
			<Hook />
		</Sequence>
		<Sequence from={sec(hookLen)} durationInFrames={sec(BODY_LEN)}>
			<Body />
		</Sequence>
	</AbsoluteFill>
);

export const MitosH147: React.FC = () => <Full hook={Hook147} hookLen={H147_LEN} />;
export const MitosH148: React.FC = () => <Full hook={Hook148} hookLen={H148_LEN} />;
export const MitosH149: React.FC = () => <Full hook={Hook149} hookLen={H149_LEN} />;
export const mitosDuration = (hookLen: number) => sec(hookLen) + sec(BODY_LEN);
