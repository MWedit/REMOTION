import React from 'react';
import {
	continueRender,
	delayRender,
	interpolate,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';

// Visual language copied from the original VSL (G4 Nature / Calciflan edit).
export const SANS = 'TrocaSans'; // Montserrat (variable)
export const SERIF = 'TrocaSerif'; // Playfair Display Italic (variable)
export const GOLD = '#EFC46A';
export const GOLD_GRAD = 'linear-gradient(180deg, #FBE3A2 0%, #EDC16B 55%, #C9933F 100%)';

const FACES: [string, string, FontFaceDescriptors][] = [
	[SANS, 'fonts/montserrat-var.ttf', {weight: '100 900'}],
	[SERIF, 'fonts/playfair-italic-var.ttf', {weight: '400 900', style: 'italic'}],
];
const handle = delayRender('load-troca-fonts');
Promise.all(
	FACES.map(([family, file, desc]) =>
		new FontFace(family, `url(${staticFile(file)}) format('truetype')`, desc)
			.load()
			.then((f) => document.fonts.add(f)),
	),
)
	.then(() => continueRender(handle))
	.catch(() => continueRender(handle));

export const FPS = 30;
export const f = (s: number) => Math.round(s * FPS);

const SHADOW = '0 3px 14px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.6)';

// blur + fade in/out used by every title line in the original
const useInOut = (start: number, end: number, inLen = 5, outLen = 5) => {
	const frame = useCurrentFrame();
	const a = interpolate(frame, [start, start + inLen], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const b = interpolate(frame, [end - outLen, end], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const v = Math.min(a, b);
	return {opacity: v, filter: `blur(${(1 - v) * 10}px)`};
};

export type TitleSpec = {
	at: number; // seconds (local to the composition)
	end: number;
	l1: string;
	l2?: string;
	step?: number; // orange numbered circle before line 1
};

export const Title: React.FC<{t: TitleSpec; top?: number}> = ({t, top = 262}) => {
	const s = f(t.at);
	const e = f(t.end);
	const a1 = useInOut(s, e);
	const a2 = useInOut(s + 5, e);
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 0,
				right: 0,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
			}}
		>
			<div
				style={{
					...a1,
					display: 'flex',
					alignItems: 'center',
					gap: 18,
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 92,
					letterSpacing: 0.5,
					color: '#fff',
					textShadow: SHADOW,
					lineHeight: 1.05,
				}}
			>
				{t.step ? (
					<div
						style={{
							width: 124,
							height: 124,
							borderRadius: 62,
							background: 'linear-gradient(180deg,#FFB15A,#F07F1F)',
							border: '5px solid #6B2E07',
							boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							color: '#2A1204',
							fontSize: 82,
							fontWeight: 800,
							textShadow: 'none',
						}}
					>
						{t.step}
					</div>
				) : null}
				<span>{t.l1}</span>
			</div>
			{t.l2 ? (
				<div
					style={{
						...a2,
						marginTop: 2,
						fontFamily: SERIF,
						fontStyle: 'italic',
						fontWeight: 800,
						fontSize: 104,
						lineHeight: 1.1,
						backgroundImage: GOLD_GRAD,
						WebkitBackgroundClip: 'text',
						backgroundClip: 'text',
						color: 'transparent',
						filter: `${a2.filter} drop-shadow(0 3px 8px rgba(0,0,0,0.55))`,
					}}
				>
					{t.l2}
				</div>
			) : null}
		</div>
	);
};

// Big counting number + label (original: "9 / GOTAS" counting up to 20)
export const BigCount: React.FC<{
	at: number;
	end: number;
	from: number;
	to: number;
	label: string;
	countDur?: number;
	top?: number;
	prefix?: string;
}> = ({at, end, from, to, label, countDur = 0.5, top = 250, prefix = ''}) => {
	const frame = useCurrentFrame();
	const s = f(at);
	const st = useInOut(s, f(end), 4, 5);
	const n = Math.round(
		interpolate(frame, [s, s + f(countDur)], [from, to], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
		}),
	);
	return (
		<div
			style={{
				...st,
				position: 'absolute',
				top,
				left: 0,
				right: 0,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				fontFamily: SANS,
			}}
		>
			<div
				style={{
					fontWeight: 900,
					fontSize: 270,
					lineHeight: 1,
					backgroundImage: GOLD_GRAD,
					WebkitBackgroundClip: 'text',
					backgroundClip: 'text',
					color: 'transparent',
					filter: `${st.filter} drop-shadow(0 4px 10px rgba(0,0,0,0.5))`,
				}}
			>
				{prefix}
				{n}
			</div>
			<div
				style={{
					fontWeight: 800,
					fontSize: 84,
					color: '#fff',
					textShadow: SHADOW,
					marginTop: -18,
				}}
			>
				{label}
			</div>
		</div>
	);
};

// ---------- word captions (small dark rounded box, 2-3 words) ----------
export type W = [string, number, number];

type Chunk = {words: string[]; s: number; e: number};

export const chunkWords = (ws: W[], maxWords = 3, maxChars = 17): Chunk[] => {
	const out: Chunk[] = [];
	let cur: W[] = [];
	const flush = () => {
		if (cur.length) out.push({words: cur.map((w) => w[0]), s: cur[0][1], e: cur[cur.length - 1][2]});
		cur = [];
	};
	for (const w of ws) {
		const len = [...cur, w].map((x) => x[0]).join(' ').length;
		if (cur.length && (cur.length >= maxWords || len > maxChars)) flush();
		cur.push(w);
		if (/[.,?!]$/.test(w[0])) flush();
	}
	flush();
	return out;
};

const strip = (w: string) => w.replace(/[.,]$/, '');

export const Captions: React.FC<{words: W[]; gold?: string[]; top?: number}> = ({
	words,
	gold = [],
	top = 1528,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const chunks = chunkWords(words);
	const idx = chunks.findIndex((c, i) => {
		const next = chunks[i + 1];
		const until = next ? next.s : c.e + 0.4;
		return t >= c.s - 0.03 && t < Math.min(until, c.e + 0.6);
	});
	if (idx < 0) return null;
	const c = chunks[idx];
	const local = frame - Math.round((c.s - 0.03) * fps);
	const pop = interpolate(local, [0, 3], [0.88, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const op = interpolate(local, [0, 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					opacity: op,
					transform: `scale(${pop})`,
					background: 'rgba(14,8,6,0.62)',
					borderRadius: 16,
					padding: '8px 22px 12px',
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 62,
					color: '#fff',
					whiteSpace: 'nowrap',
				}}
			>
				{c.words.map((w, i) => (
					<span key={i} style={{color: gold.includes(strip(w)) ? GOLD : '#fff'}}>
						{strip(w)}
						{i < c.words.length - 1 ? ' ' : ''}
					</span>
				))}
			</div>
		</div>
	);
};
