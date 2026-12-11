import React from 'react';
import {
	AbsoluteFill,
	Audio,
	OffthreadVideo,
	Sequence,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {SANS} from '../troca/style';
import {W, WBODY, WHOOK} from './words';

export const H301_FPS = 25;
export const HOOK_LEN = 8.576;
export const BODY_LEN = 80.128;
export const h301Duration = Math.round((HOOK_LEN + BODY_LEN) * H301_FPS);

const sec = (s: number) => Math.round(s * H301_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const RED = '#FF2A2A';
const OUTLINE = '0 0 3px #000, 0 5px 16px rgba(0,0,0,0.8)';
const CAP_TOP = 1288;

// ---------- captions: white caps, black outline, red keyword ----------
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
		if (punct || chars > 15 || cur.length >= 3 || gap > 0.35) flush();
	});
	flush();
	out.forEach((c, i) => {
		const n = out[i + 1];
		c.end = n ? Math.min(n.start, c.end + 0.4) : c.end + 0.4;
	});
	return out;
};

const Captions: React.FC<{words: W[]; top?: number}> = ({words, top = CAP_TOP}) => {
	const frame = useCurrentFrame();
	const t = frame / H301_FPS;
	const chunks = React.useMemo(() => chunkify(words), [words]);
	const c = chunks.find((x) => t >= x.start - 0.04 && t < x.end);
	if (!c) return null;
	const k = interpolate(t, [c.start - 0.04, c.start + 0.1], [0.85, 1], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 50,
				right: 50,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: '0 22px',
				transform: `scale(${k})`,
			}}
		>
			{c.words.map(([w, , , red], i) => (
				<span
					key={i}
					style={{
						fontFamily: SANS,
						fontWeight: 900,
						fontSize: 84,
						lineHeight: 1.1,
						textTransform: 'uppercase',
						color: red ? RED : '#fff',
						WebkitTextStroke: '14px #000',
						paintOrder: 'stroke fill',
						textShadow: OUTLINE,
					}}
				>
					{w.replace(/[.,:…]+$/, '')}
				</span>
			))}
		</div>
	);
};

// ---------- pieces ----------
const usePop = (at: number, end?: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const a = spring({frame: frame - sec(at), fps, config: {damping: 13, stiffness: 180}});
	const o = end === undefined ? 1 : interpolate(frame, [sec(end) - 4, sec(end)], [1, 0], clamp);
	return {a, o, vis: frame >= sec(at) && (end === undefined || frame < sec(end))};
};

// Cartela: white caps + black outline, keyword in red
const Cartela: React.FC<{at: number; end: number; parts: [string, boolean][]; top?: number; size?: number}> = ({
	at,
	end,
	parts,
	top = 330,
	size = 104,
}) => {
	const {a, o, vis} = usePop(at, end);
	if (!vis) return null;
	return (
		<div style={{position: 'absolute', top, left: 30, right: 30, textAlign: 'center', opacity: o}}>
			<div
				style={{
					display: 'inline-block',
					transform: `scale(${0.6 + 0.4 * a}) rotate(${(1 - a) * -4}deg)`,
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: size,
					lineHeight: 1.05,
					textTransform: 'uppercase',
					WebkitTextStroke: '18px #000',
					paintOrder: 'stroke fill',
					textShadow: OUTLINE,
				}}
			>
				{parts.map(([s, red], i) =>
					s === '\n' ? (
						<br key={i} />
					) : (
						<span key={i} style={{color: red ? RED : '#fff'}}>
							{s}
						</span>
					),
				)}
			</div>
		</div>
	);
};

const Vid: React.FC<{
	src: string;
	len: number;
	dur: number;
	off?: number;
	zoom?: [number, number];
	origin?: string;
	filter?: string;
}> = ({src, len, dur, off = 0, zoom = [1.02, 1.1], origin = '50% 50%', filter}) => {
	const frame = useCurrentFrame();
	const avail = len - off - 0.08;
	const rate = dur > avail ? avail / dur : 1;
	const z = interpolate(frame, [0, sec(dur)], zoom, clamp);
	const flash = interpolate(frame, [0, 3], [0.2, 0], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<OffthreadVideo
				src={staticFile(src)}
				startFrom={sec(off)}
				playbackRate={rate}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin, filter}}
			/>
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
		</AbsoluteFill>
	);
};

// hides the burnt-in subtitles of the original b-roll
const SubMask: React.FC<{top?: number; tint?: string; h?: number}> = ({top = 1232, tint = 'rgba(0,0,0,0.6)', h = 172}) => (
	<div
		style={{
			position: 'absolute',
			top,
			left: 0,
			right: 0,
			height: h,
			backdropFilter: 'blur(48px)',
			WebkitBackdropFilter: 'blur(48px)',
			background: tint,
			maskImage: 'linear-gradient(180deg, transparent 0%, #000 25%, #000 75%, transparent 100%)',
			WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 25%, #000 75%, transparent 100%)',
		}}
	/>
);

type BShot = {src: string; len: number; from: number; to: number; off?: number; zoom?: [number, number]; origin?: string; mask?: number; tint?: string};
const B = (src: string, len: number, from: number, to: number, extra: Partial<BShot> = {}): BShot => ({src, len, from, to, ...extra});

// body timeline (seconds in body audio)
const SHOTS: BShot[] = [
	B('h301/farm.mp4', 1.68, 8.9, 10.9),
	B('h301/head.mp4', 2.2, 10.9, 12.9),
	B('h301/pill.mp4', 2.62, 19.2, 21.9, {tint: 'rgba(230,230,230,0.92)'}),
	B('h301/q40.mp4', 0.98, 25.6, 27.4, {zoom: [1.0, 1.12]}),
	B('h301/tank.mp4', 1.26, 28.1, 29.7),
	B('h301/hose.mp4', 1.8, 29.7, 32.1),
	B('h301/pack.mp4', 4.0, 38.9, 40.4, {zoom: [1.35, 1.45], origin: '50% 92%', mask: 1085, off: 0.1}),
	B('h301/stairs.mp4', 2.93, 40.4, 44.0),
	B('h301/pack.mp4', 4.0, 52.7, 57.9, {zoom: [1.0, 1.08], off: 0.1}),
	B('h301/quiz.mp4', 6.08, 59.6, 66.6, {zoom: [1.0, 1.06]}),
];

// avatar body (full screen) with punch-ins
const Avatar: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / H301_FPS;
	// subtle alternating punch-ins every cut; strong zoom on the box at "olha a caixa aqui"
	const box = interpolate(t, [50.3, 50.9, 52.6, 52.7], [0, 1, 1, 0], clamp);
	const cuts = [0, 5.9, 12.9, 21.9, 27.4, 32.1, 44.0, 47.4, 57.9, 66.6, 70.1, 72.9, 77.8];
	let idx = 0;
	cuts.forEach((c, i) => {
		if (t >= c) idx = i;
	});
	const base = idx % 2 === 0 ? 1.0 : 1.14;
	const drift = interpolate(t - cuts[idx], [0, 6], [0, 0.03], clamp);
	const s = base + drift + box * 0.75;
	const ox = 50 - box * 34;
	const oy = 38 + box * 7;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<OffthreadVideo
				src={staticFile('h301/body.mp4')}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`, transformOrigin: `${ox}% ${oy}%`}}
			/>
		</AbsoluteFill>
	);
};

// split: same avatar, left = 10 days ago (hunched, dim), right = today
const Split: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const inL = spring({frame, fps, config: {damping: 200}, durationInFrames: 8});
	const inR = spring({frame: frame - sec(2.4), fps, config: {damping: 200}, durationInFrames: 8});
	const half = (left: boolean) => (
		<div style={{position: 'absolute', top: 0, bottom: 0, left: left ? 0 : 540, width: 540, overflow: 'hidden', background: '#000'}}>
			<OffthreadVideo
				src={staticFile('h301/body.mp4')}
				startFrom={sec(34.5)}
				muted
				style={{
					position: 'absolute',
					top: 0,
					left: -270,
					width: 1080,
					height: 1920,
					objectFit: 'cover',
					transform: left ? 'translateY(70px) rotate(-4deg) scale(1.06)' : 'scale(1.02)',
					transformOrigin: '50% 30%',
					filter: left ? 'grayscale(0.85) brightness(0.55) contrast(0.9) blur(0.6px)' : 'saturate(1.25) brightness(1.1) contrast(1.05)',
				}}
			/>
			{left ? <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,20,40,0.45), rgba(0,0,0,0.35))'}} /> : null}
			<div
				style={{
					position: 'absolute',
					top: 250,
					left: 0,
					right: 0,
					textAlign: 'center',
					opacity: left ? inL : inR,
					transform: `scale(${0.7 + 0.3 * (left ? inL : inR)})`,
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 70,
					lineHeight: 1.05,
					color: left ? '#fff' : RED,
					WebkitTextStroke: '14px #000',
					paintOrder: 'stroke fill',
					textShadow: OUTLINE,
				}}
			>
				{left ? (
					<>
						10 DIAS
						<br />
						ATRÁS
					</>
				) : (
					'HOJE'
				)}
			</div>
		</div>
	);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{half(true)}
			{half(false)}
			<div style={{position: 'absolute', top: 0, bottom: 0, left: 536, width: 8, background: '#fff', boxShadow: '0 0 18px rgba(0,0,0,0.6)'}} />
		</AbsoluteFill>
	);
};

// CTA button (as in the base)
const Button: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {a, vis} = usePop(at);
	if (!vis) return null;
	const pulse = 1 + 0.04 * Math.sin((frame - sec(at)) / 4);
	const chev = (frame - sec(at)) % 18;
	return (
		<div style={{position: 'absolute', top: 1560, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div
				style={{
					transform: `scale(${(0.5 + 0.5 * a) * pulse})`,
					background: 'linear-gradient(180deg, #FF3B30 0%, #D10F0F 100%)',
					color: '#fff',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 58,
					padding: '26px 54px',
					borderRadius: 80,
					border: '5px solid #fff',
					boxShadow: '0 10px 34px rgba(0,0,0,0.55)',
					letterSpacing: 1,
				}}
			>
				CLICA NO BOTÃO ABAIXO
			</div>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 8, opacity: a}}>
				{[0, 1, 2].map((i) => (
					<div
						key={i}
						style={{
							width: 46,
							height: 46,
							borderRight: '12px solid #fff',
							borderBottom: '12px solid #fff',
							transform: 'rotate(45deg)',
							marginTop: -14,
							opacity: Math.abs(chev / 6 - i) < 1 ? 1 : 0.35,
							filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.8))',
						}}
					/>
				))}
			</div>
		</div>
	);
};

// regional map: "1 lote por região" — dots light up, some cities sell out
const CITIES: [number, number, string, boolean][] = [
	[610, 620, 'MANAUS', true],
	[850, 760, 'FORTALEZA', true],
	[905, 900, 'RECIFE', false],
	[820, 1040, 'SALVADOR', true],
	[560, 1080, 'CUIABÁ', false],
	[690, 1150, 'BRASÍLIA', true],
	[760, 1300, 'BH', false],
	[640, 1400, 'SÃO PAULO', true],
	[780, 1350, 'RIO', false],
	[580, 1520, 'CURITIBA', true],
	[520, 1660, 'PORTO ALEGRE', false],
];
const MapShot: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{background: 'radial-gradient(circle at 55% 50%, #1b2436 0%, #07090f 75%)'}}>
			{/* dotted land grid */}
			<svg width={1080} height={1920} style={{position: 'absolute', top: 0, left: -170}}>
				<defs>
					<clipPath id="br">
						<path d="M330 560 L520 470 L700 520 L820 600 L960 760 L980 900 L900 1080 L820 1230 L790 1360 L700 1460 L640 1560 L560 1720 L470 1760 L470 1600 L520 1480 L470 1360 L360 1250 L300 1080 L220 900 L250 700 Z" />
					</clipPath>
				</defs>
				<g clipPath="url(#br)">
					{Array.from({length: 60}).map((_, r) =>
						Array.from({length: 40}).map((__, c) => (
							<circle key={`${r}-${c}`} cx={200 + c * 22} cy={440 + r * 22} r={6} fill="#3a4a66" />
						)),
					)}
				</g>
			</svg>
			{CITIES.map(([x, y, name, out], i) => {
				const at = 3 + i * 2;
				const p = spring({frame: frame - at, fps, config: {damping: 12}});
				const soldAt = 30 + i * 2;
				const sold = out && frame >= soldAt;
				const col = sold ? '#777' : RED;
				return (
					<div key={name} style={{position: 'absolute', left: x - 190, top: y - 20, transform: `scale(${p})`}}>
						<div style={{width: 40, height: 40, borderRadius: 20, background: col, border: '5px solid #fff', boxShadow: sold ? 'none' : `0 0 ${20 + 10 * Math.sin(frame / 3)}px ${RED}`}} />
						<div
							style={{
								position: 'absolute',
								left: 48,
								top: -2,
								whiteSpace: 'nowrap',
								fontFamily: SANS,
								fontWeight: 900,
								fontSize: 26,
								color: sold ? '#bbb' : '#fff',
								textShadow: '0 2px 6px #000',
							}}
						>
							{sold ? `${name} ✕ ESGOTADO` : name}
						</div>
					</div>
				);
			})}
			<Cartela at={0.05} end={99} parts={[['1 LOTE ', false], ['POR REGIÃO', true]]} top={210} size={96} />
		</AbsoluteFill>
	);
};

// ---------- hook (green screen + full avatar) ----------
const GS_END = 3.6;
const Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / H301_FPS;
	const pop = interpolate(t, [GS_END, GS_END + 0.12], [1.12, 1.0], clamp);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Audio src={staticFile('h301/hook.mp4')} />
			{/* full avatar after the green-screen phrase */}
			<Sequence from={sec(GS_END)}>
				<AbsoluteFill style={{overflow: 'hidden'}}>
					<OffthreadVideo
						src={staticFile('h301/hook.mp4')}
						startFrom={sec(GS_END)}
						muted
						style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${pop})`, transformOrigin: '50% 40%'}}
					/>
				</AbsoluteFill>
			</Sequence>
			{/* green screen: muted packshot behind, avatar cut out in the bottom half */}
			<Sequence durationInFrames={sec(GS_END)}>
				<AbsoluteFill>
					<Vid src="h301/pack.mp4" len={4.0} dur={GS_END} zoom={[1.22, 1.3]} origin="50% 20%" />
					<SubMask top={1500} h={190} />
					<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.45) 100%)'}} />
					<div style={{position: 'absolute', left: 40, width: 1000, height: 1778, top: 700, overflow: 'hidden'}}>
						<OffthreadVideo
							src={staticFile('h301/hook_fg.webm')}
							transparent
							muted
							style={{width: 1000, height: 1778, filter: 'drop-shadow(0 0 22px rgba(0,0,0,0.55))'}}
						/>
					</div>
				</AbsoluteFill>
			</Sequence>
			<Captions words={WHOOK} top={GS_END > t ? 190 : CAP_TOP} />
		</AbsoluteFill>
	);
};

// ---------- body ----------
const Body: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / H301_FPS;
	const inSplit = t >= 34.5 && t < 38.9;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Audio src={staticFile('h301/body.mp4')} />
			<Avatar />
			{SHOTS.map((s, i) => (
				<Sequence key={i} from={sec(s.from)} durationInFrames={sec(s.to) - sec(s.from)}>
					<Vid src={s.src} len={s.len} dur={s.to - s.from} off={s.off} zoom={s.zoom} origin={s.origin} />
					<SubMask top={s.mask} tint={s.tint} />
				</Sequence>
			))}
			<Sequence from={sec(34.5)} durationInFrames={sec(38.9) - sec(34.5)}>
				<Split />
			</Sequence>
			<Sequence from={sec(75.1)} durationInFrames={sec(77.8) - sec(75.1)}>
				<MapShot />
			</Sequence>
			{/* nota 3: cartela */}
			<Cartela at={2.8} end={5.9} parts={[['R$ 19,90', false], ['\n', false], ['MAIS NADA', true]]} size={118} top={260} />
			{/* nota 5 */}
			<Cartela at={38.95} end={40.4} parts={[['2 CÁPSULAS', false], [' · ', false], ['10 DIAS', true]]} size={76} top={300} />
			{t < 75.1 || t >= 77.8 ? <Button at={70.1} /> : null}
			{inSplit ? null : <Captions words={WBODY} />}
			{inSplit ? <Captions words={WBODY} top={1500} /> : null}
		</AbsoluteFill>
	);
};

export const H301B189_5: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<Sequence durationInFrames={sec(HOOK_LEN)}>
			<Hook />
		</Sequence>
		<Sequence from={sec(HOOK_LEN)}>
			<Body />
		</Sequence>
	</AbsoluteFill>
);
