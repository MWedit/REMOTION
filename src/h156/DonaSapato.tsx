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
import {CLIPS, type Clip, type W} from './data';

// H156 / H157 / H158 "Dona Sapato" — UGC single voice, 9:16, staged persona.
export const DS_FPS = 25;
const sec = (s: number) => Math.round(s * DS_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const YEL = '#FFD52E';
const SHADOW = '0 0 3px #000, 0 6px 18px rgba(0,0,0,0.8)';

// ---------- word helpers ----------
const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9%]/g, '');
// start (or end) time of the n-th occurrence of a word
const wt = (ws: W[], word: string, n = 0, end = false): number => {
	const k = norm(word);
	let c = 0;
	for (const w of ws) {
		if (norm(w[0]) === k) {
			if (c === n) return end ? w[2] : w[1];
			c++;
		}
	}
	throw new Error(`word not found: ${word} #${n}`);
};

const KEY = new Set(
	[
		'chinelo', 'casamento', 'neta', 'sapato', 'caixa', 'formigamento', 'calcar', 'natural', 'castigo', 'queima',
		'frescura', 'idade', 'descobrir', 'resolver', '60', 'sessenta', 'fechado', 'truque', 'semanas', 'formigou',
		'queimou', 'couro', 'mesa', 'nervo', 'desencapado', 'especialista', 'magnesio', 'raro', '4%', '68', 'manha',
		'formatura', 'cerimonia', 'ninguem', 'botao', 'agora', 'familia', 'deitar', 'escondendo', 'gastado', 'farmacia',
		'segundos', 'seis', '6', 'calco', 'calcava', 'inteira', 'embaixo',
	].map(norm),
);

// display fixes: numbers as digits
const display = (w: string) =>
	w
		.replace(/[.,:;…!?]+$/, '')
		.replace(/^sessenta$/i, '60')
		.replace(/^seis$/i, '6')
		.toUpperCase();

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
		const punct = /[.,:?!…]$/.test(w[0]);
		const next = ws[i + 1];
		const gap = next ? next[1] - w[2] : 1;
		if (punct || chars > 15 || cur.length >= 3 || gap > 0.3) flush();
	});
	flush();
	out.forEach((c, i) => {
		const n = out[i + 1];
		c.end = n ? Math.min(n.start, c.end + 0.35) : c.end + 0.35;
	});
	return out;
};

const Captions: React.FC<{words: W[]; top: number; hide?: [number, number][]}> = ({words, top, hide = []}) => {
	const frame = useCurrentFrame();
	const t = frame / DS_FPS;
	const chunks = React.useMemo(() => chunkify(words), [words]);
	if (hide.some(([a, b]) => t >= a && t < b)) return null;
	const c = chunks.find((x) => t >= x.start - 0.04 && t < x.end);
	if (!c) return null;
	const k = interpolate(t, [c.start - 0.04, c.start + 0.1], [0.82, 1], clamp);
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
				alignItems: 'center',
				gap: '0 24px',
				transform: `scale(${k})`,
			}}
		>
			{c.words.map(([w], i) => {
				const key = KEY.has(norm(w));
				return (
					<span
						key={i}
						style={{
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: key ? 98 : 88,
							lineHeight: 1.1,
							color: key ? YEL : '#fff',
							WebkitTextStroke: '4px #000',
							paintOrder: 'stroke fill',
							textShadow: SHADOW,
						}}
					>
						{display(w)}
					</span>
				);
			})}
		</div>
	);
};

// ---------- persistent seal ----------
const Seal: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			top: 64,
			left: 48,
			background: 'rgba(0,0,0,0.55)',
			color: '#fff',
			fontFamily: SANS,
			fontWeight: 800,
			fontSize: 38,
			letterSpacing: 3,
			padding: '8px 20px',
			borderRadius: 10,
			border: '2px solid rgba(255,255,255,0.65)',
		}}
	>
		ENCENAÇÃO
	</div>
);

// ---------- talking-head clip with jump-cut punch-ins ----------
const Talk: React.FC<{clip: Clip; src: string; pos?: string; zoomBase?: number}> = ({clip, src, pos = '50% 30%', zoomBase = 1}) => {
	const frame = useCurrentFrame();
	const t = frame / DS_FPS;
	const seg = clip.cuts.filter((c) => t >= c).length;
	const punch = seg % 2 === 1 ? 1.1 : 1;
	const drift = interpolate(t, [0, clip.dur], [1, 1.04], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<OffthreadVideo
				src={staticFile(src)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					objectPosition: pos,
					transform: `scale(${zoomBase * punch * drift})`,
					transformOrigin: '50% 28%',
				}}
			/>
		</AbsoluteFill>
	);
};

// ---------- b-roll (muted, fitted to its slot) ----------
const CLIP_LEN: Record<string, number> = {
	box: 6, tableA: 6, rack: 6, sole: 6, flinch: 5, tableB: 5, wire: 5, nerve: 5, grad: 6, step: 5, morning: 5,
};
const Roll: React.FC<{c: string; off?: number; zoom?: [number, number]; pos?: string; fit?: boolean}> = ({c, off = 0, zoom = [1.02, 1.1], pos = '50% 50%', fit = false}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const dur = durationInFrames / DS_FPS;
	const avail = CLIP_LEN[c] - off - 0.1;
	const rate = fit || dur > avail ? avail / dur : 1;
	const z = interpolate(frame, [0, durationInFrames], zoom, clamp);
	const flash = interpolate(frame, [0, 3], [0.35, 0], clamp);
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<OffthreadVideo
				src={staticFile(`h156/${c}.mp4`)}
				startFrom={Math.round(off * DS_FPS)}
				playbackRate={rate}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`}}
			/>
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
		</AbsoluteFill>
	);
};

// bottom gradient so captions read on any background
const Shade: React.FC = () => (
	<AbsoluteFill
		style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}}
	/>
);

// ---------- on-screen text ----------
const usePop = (at: number, end?: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const a = spring({frame: frame - sec(at), fps, config: {damping: 13, stiffness: 180}});
	const o = end === undefined ? 1 : interpolate(frame, [sec(end) - 4, sec(end)], [1, 0], clamp);
	return {a, o, vis: frame >= sec(at) && (end === undefined || frame < sec(end))};
};

// punchy yellow card (FORMIGA E QUEIMA…, SÓ 4%, 6 SEMANAS DEPOIS, TRUQUE…)
const Card: React.FC<{text: string; at: number; end: number; top?: number; size?: number}> = ({text, at, end, top = 330, size = 96}) => {
	const {a, o, vis} = usePop(at, end);
	if (!vis) return null;
	return (
		<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
			<div
				style={{
					transform: `scale(${0.6 + 0.4 * a}) rotate(-2deg)`,
					background: YEL,
					color: '#111',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: size,
					lineHeight: 1.05,
					padding: '18px 34px',
					borderRadius: 18,
					textAlign: 'center',
					maxWidth: 940,
					boxShadow: '0 12px 34px rgba(0,0,0,0.5)',
					border: '5px solid #111',
				}}
			>
				{text}
			</div>
		</div>
	);
};

// TikTok-native POV text (white box, black text)
const Pov: React.FC<{text: string; end: number}> = ({text, end}) => {
	const {a, o, vis} = usePop(0.05, end);
	if (!vis) return null;
	return (
		<div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o * Math.min(1, a * 1.5)}}>
			<div
				style={{
					transform: `translateY(${(1 - a) * 20}px)`,
					background: '#fff',
					color: '#111',
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 62,
					lineHeight: 1.2,
					padding: '16px 30px',
					borderRadius: 16,
					textAlign: 'center',
					maxWidth: 900,
				}}
			>
				{text}
			</div>
		</div>
	);
};

// ---------- phone playing the expert video (no face, no lab coat) ----------
const Phone: React.FC<{bg: string; bgClip: Clip}> = ({bg, bgClip}) => {
	const frame = useCurrentFrame();
	const {durationInFrames, fps} = useVideoConfig();
	const a = spring({frame, fps, config: {damping: 16, stiffness: 120}});
	const p = interpolate(frame, [0, durationInFrames], [0.31, 0.47], clamp);
	const tilt = interpolate(frame, [0, durationInFrames], [-4, -1], clamp);
	const W = 600;
	const H = 1220;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{filter: 'blur(22px) brightness(0.55)', transform: 'scale(1.15)'}}>
				<Talk clip={bgClip} src={bg} />
			</AbsoluteFill>
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div
					style={{
						width: W,
						height: H,
						marginTop: -260,
						borderRadius: 74,
						background: '#0c0c0e',
						padding: 22,
						boxShadow: '0 40px 90px rgba(0,0,0,0.7), inset 0 0 0 3px #333',
						transform: `translateY(${(1 - a) * 300}px) rotate(${tilt}deg) scale(${0.92 + 0.08 * a})`,
					}}
				>
					<div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 54, overflow: 'hidden', background: '#ECE9E4'}}>
						<OffthreadVideo
							src={staticFile('h156/nerve.mp4')}
							muted
							style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.35)'}}
						/>
						<div style={{position: 'absolute', top: 64, left: 36, right: 36, color: '#333', fontFamily: SANS, fontWeight: 700, fontSize: 30}}>
							Dor nos pés: o que ninguém explica
						</div>
						{/* player controls */}
						<div style={{position: 'absolute', left: 36, right: 36, bottom: 150}}>
							<div style={{height: 10, borderRadius: 6, background: 'rgba(0,0,0,0.18)'}}>
								<div style={{width: `${p * 100}%`, height: '100%', borderRadius: 6, background: '#E63B3B'}} />
							</div>
							<div
								style={{
									position: 'absolute',
									top: -9,
									left: `calc(${p * 100}% - 14px)`,
									width: 28,
									height: 28,
									borderRadius: 14,
									background: '#E63B3B',
								}}
							/>
							<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 18, color: '#444', fontFamily: SANS, fontWeight: 700, fontSize: 28}}>
								<span>{`${Math.floor((p * 540) / 60)}:${String(Math.floor((p * 540) % 60)).padStart(2, '0')}`}</span>
								<span>9:00</span>
							</div>
						</div>
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- end card ----------
const EndCard: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {a, vis} = usePop(at);
	if (!vis) return null;
	const f = frame - sec(at);
	const pulse = 1 + 0.045 * Math.sin(f / 3.2);
	const bob = Math.abs(Math.sin(f / 5)) * 26;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 100%)', opacity: a}} />
			<div style={{position: 'absolute', top: 1460, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div
					style={{
						transform: `scale(${a * pulse})`,
						background: YEL,
						color: '#111',
						fontFamily: SANS,
						fontWeight: 900,
						fontSize: 70,
						padding: '24px 54px',
						borderRadius: 80,
						boxShadow: '0 14px 36px rgba(0,0,0,0.55)',
						border: '5px solid #111',
					}}
				>
					▶ ASSISTA AO VÍDEO
				</div>
				<svg width="150" height="190" viewBox="0 0 150 190" style={{marginTop: 18, transform: `translateY(${bob}px)`, opacity: a, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.7))'}}>
					<path d="M60 0 H90 V110 H140 L75 185 L10 110 H60 Z" fill="#fff" stroke="#111" strokeWidth="6" strokeLinejoin="round" />
				</svg>
			</div>
		</AbsoluteFill>
	);
};

// ---------- body (shared by the 3 hooks) ----------
const B1 = CLIPS.b1;
const B2 = CLIPS.b2;
const B3 = CLIPS.b3;
const O2 = B1.dur;
const O3 = B1.dur + B2.dur;
const BODY_WORDS: W[] = [
	...B1.words,
	...B2.words.map(([w, s, e]): W => [w, s + O2, e + O2]),
	...B3.words.map(([w, s, e]): W => [w, s + O3, e + O3]),
];
export const BODY_LEN = O3 + Math.min(B3.dur, B3.words[B3.words.length - 1][2] + 0.7);

type Cue = {c: string; from: number; to: number; off?: number; zoom?: [number, number]; pos?: string};
const b1 = (w: string, n = 0, end = false) => wt(B1.words, w, n, end);
const b2 = (w: string, n = 0, end = false) => O2 + wt(B2.words, w, n, end);
const b3 = (w: string, n = 0, end = false) => O3 + wt(B3.words, w, n, end);

const T = {
	sole: [0, b1('mas') - 0.05],
	flinch: [b1('mas') - 0.05, b1('fui') - 0.08],
	burnText: [b1('formigou'), b1('fui') - 0.1],
	table: [b1('fui') - 0.08, b1('todo') - 0.08],
	nerve: [b1('capa'), b1('nem') - 0.12],
	wire: [b1('nem') - 0.12, O2],
	phone: [O2, b2('raro', 0, true) + 0.25],
	pct: [b2('so'), b2('seis') - 0.05],
	six: [b2('seis'), b2('calcava') - 0.05],
	morning: [b2('seis') - 0.05, b2('formatura') - 0.45],
	grad: [b2('formatura') - 0.45, b2('sem') - 0.05],
	step: [b2('sem') - 0.05, O3],
	trick: [b3('truque'), b3('entao') - 0.05],
	end: b3('toca') - 0.1,
};

const CUES: Cue[] = [
	{c: 'sole', from: T.sole[0], to: T.sole[1], off: 0.3, zoom: [1.0, 1.06]},
	{c: 'flinch', from: T.flinch[0], to: T.flinch[1], off: 0.5},
	{c: 'tableA', from: T.table[0], to: T.table[1], off: 0.3},
	{c: 'nerve', from: T.nerve[0], to: T.nerve[1], off: 0, zoom: [1.25, 1.4]},
	{c: 'wire', from: T.wire[0], to: T.wire[1], off: 0.6, zoom: [1.05, 1.2]},
	{c: 'morning', from: T.morning[0], to: T.morning[1], off: 0.4},
	{c: 'grad', from: T.grad[0], to: T.grad[1], off: 0.5},
	{c: 'step', from: T.step[0], to: T.step[1], off: 0.2},
];

const Body: React.FC<{captions: boolean}> = ({captions}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<Sequence durationInFrames={sec(O2)}>
			<Talk clip={B1} src="h156/talk_b1.mp4" />
		</Sequence>
		<Sequence from={sec(O2)} durationInFrames={sec(B2.dur)}>
			<Talk clip={B2} src="h156/talk_b2.mp4" />
		</Sequence>
		<Sequence from={sec(O3)}>
			<Talk clip={B3} src="h156/talk_b3.mp4" />
		</Sequence>
		{CUES.map((q, i) => (
			<Sequence key={i} from={sec(q.from)} durationInFrames={sec(q.to) - sec(q.from)}>
				<Roll c={q.c} off={q.off} zoom={q.zoom} pos={q.pos} />
			</Sequence>
		))}
		<Sequence from={sec(T.phone[0])} durationInFrames={sec(T.phone[1]) - sec(T.phone[0])}>
			<Phone bg="h156/talk_b2.mp4" bgClip={B2} />
		</Sequence>
		<Shade />
		<Card text="FORMIGA E QUEIMA SÓ DE ENCOSTAR" at={T.burnText[0]} end={T.burnText[1]} size={84} />
		<Card text="SÓ 4%" at={T.pct[0]} end={T.pct[1]} size={150} />
		<Card text="6 SEMANAS DEPOIS" at={T.six[0]} end={T.six[1]} size={100} />
		<Card text="TRUQUE DE 60 SEGUNDOS" at={T.trick[0]} end={T.trick[1]} size={92} />
		<EndCard at={T.end} />
		{captions ? <Captions words={BODY_WORDS} top={1180} /> : null}
	</AbsoluteFill>
);

// ---------- hooks ----------
const hookLen = (c: Clip) => Math.min(c.dur, c.words[c.words.length - 1][2] + 0.18);
export const H156_LEN = hookLen(CLIPS.h156);
export const H157_LEN = hookLen(CLIPS.h157);
export const H158_LEN = hookLen(CLIPS.h158);
export const dsDuration = (hook: number) => sec(hook) + sec(BODY_LEN);

// H156 [CONFISSAO]: hands open the box, POV text, dry cut to her talking
const Hook156: React.FC<{captions: boolean}> = ({captions}) => {
	const c = CLIPS.h156;
	const cut = wt(c.words, 'caixa', 0, true) + 0.05;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Talk clip={c} src="h156/talk_h156.mp4" />
			<Sequence durationInFrames={sec(cut)}>
				<Roll c="box" off={0} zoom={[1.0, 1.08]} fit />
			</Sequence>
			<Shade />
			<Pov text="FUI DE CHINELO NO CASAMENTO DA MINHA NETA" end={cut} />
			{captions ? <Captions words={c.words} top={1180} /> : null}
		</AbsoluteFill>
	);
};

// H157 [FORMULA-3-LINHAS]: split, feet in flip-flops under the party table on top, her talking below
const Hook157: React.FC<{captions: boolean}> = ({captions}) => {
	const c = CLIPS.h157;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 960, overflow: 'hidden'}}>
				<Roll c="tableB" off={0} zoom={[1.0, 1.08]} pos="50% 75%" />
			</div>
			<div style={{position: 'absolute', top: 960, left: 0, width: 1080, height: 960, overflow: 'hidden'}}>
				<Talk clip={c} src="h156/talk_h157.mp4" pos="50% 22%" />
			</div>
			<div style={{position: 'absolute', top: 955, left: 0, right: 0, height: 10, background: '#fff'}} />
			{captions ? <Captions words={c.words} top={850} /> : null}
		</AbsoluteFill>
	);
};

// H158 [QUALIFICACAO-SE-VOCE]: green screen — her cut-out (bust) in front of the rack of unused closed shoes,
// her feet in socks stay visible on the floor
const Hook158: React.FC<{captions: boolean}> = ({captions}) => {
	const c = CLIPS.h158;
	const frame = useCurrentFrame();
	const t = frame / DS_FPS;
	const seg = c.cuts.filter((x) => t >= x).length;
	const punch = seg % 2 === 1 ? 1.05 : 1;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: 'scale(1.22)', transformOrigin: '0% 100%'}}>
				<Roll c="rack" off={0} zoom={[1.0, 1.05]} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'rgba(0,0,0,0.1)'}} />
			<div
				style={{
					position: 'absolute',
					left: -170,
					bottom: -60,
					width: 1080,
					height: 1920,
					transform: `scale(${0.7 * punch})`,
					transformOrigin: '30% 100%',
					WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 60%, transparent 70%)',
					maskImage: 'linear-gradient(180deg, #000 0%, #000 60%, transparent 70%)',
				}}
			>
				<OffthreadVideo
					src={staticFile('h156/talk_h158_fg.webm')}
					transparent
					muted
					style={{width: '100%', height: '100%', filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.45))'}}
				/>
			</div>
			<Audio src={staticFile('h156/talk_h158.mp4')} />
			<Shade />
			{captions ? <Captions words={c.words} top={330} /> : null}
		</AbsoluteFill>
	);
};

const make = (Hook: React.FC<{captions: boolean}>, len: number) => {
	const C: React.FC<{captions: boolean}> = ({captions}) => (
		<AbsoluteFill style={{background: '#000'}}>
			<Sequence durationInFrames={sec(len)}>
				<Hook captions={captions} />
			</Sequence>
			<Sequence from={sec(len)}>
				<Body captions={captions} />
			</Sequence>
			<Seal />
		</AbsoluteFill>
	);
	return C;
};

export const DonaSapatoH156 = make(Hook156, H156_LEN);
export const DonaSapatoH157 = make(Hook157, H157_LEN);
export const DonaSapatoH158 = make(Hook158, H158_LEN);
