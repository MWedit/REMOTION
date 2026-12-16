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
import {BODY, H210, H211, H212, type W} from './words';

// E4 "a festa inteira sentada" — UGC selfie on the veranda, 9:16, single take, low voice.
// Hook (H210 / H211 / H212) + body + CTA. Captions only. No product on screen. No seal.
// Extra motion: zoom/flash transitions on every cut, pop-in texts and matching sound effects.
export const E4_FPS = 30;
const sec = (s: number) => Math.round(s * E4_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const YEL = '#FFE500';
const RED = '#E0201B';
const SHADOW = '0 0 4px #000, 0 6px 18px rgba(0,0,0,0.85)';

const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9-]/g, '');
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
const lastEnd = (ws: W[]) => ws[ws.length - 1][2];

// ---------- media ----------
const HOOKS = {
	h210: {src: 'e4/talk_h210.mp4', words: H210, len: lastEnd(H210) + 0.3},
	h211: {src: 'e4/talk_h211.mp4', words: H211, len: lastEnd(H211) + 0.3},
	h212: {src: 'e4/talk_h212.mp4', words: H212, len: lastEnd(H212) + 0.3},
};
type HookId = keyof typeof HOOKS;
export const BODY_LEN = 69.0;
export const e4Duration = (h: HookId) => sec(HOOKS[h].len) + sec(BODY_LEN);
const ROLL_LEN: Record<string, number> = {br_cadeira: 5.2, br_ajuda: 5.2, br_mesa: 5.2, br_festa: 5.2, br_carrinho: 5.2};

// ---------- sound effects ----------
const Sfx: React.FC<{at: number; s: string; v?: number; len?: number}> = ({at, s, v = 0.5, len = 3}) => (
	<Sequence from={Math.max(0, sec(at))} durationInFrames={sec(len)} layout="none">
		<Audio src={staticFile(`e4/sfx/${s}.mp3`)} volume={v} />
	</Sequence>
);

// ---------- captions: 2 yellow words, centre ----------
const FUNC = new Set(['e', 'o', 'a', 'os', 'as', 'no', 'na', 'de', 'da', 'do', 'que', 'em', 'um', 'uma', 'pra', 'com', 'se', 'nem', 'eu', 'meu', 'seu', 'ele', 'ela', 'por', 'mais', 'tem', 'te', 'me', 'nessa', 'numa', 'pelo', 'so', 'nao']);
type Chunk = {words: W[]; start: number; end: number};
const chunkify = (ws: W[], max = 2): Chunk[] => {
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
		const nextFits = next && chars + next[0].length < 15;
		const dangling = FUNC.has(norm(w[0])) && !punct && next && gap <= 0.3 && chars + next[0].length < 19 && cur.length <= max;
		if (dangling) return;
		if (punct || cur.length >= max || gap > 0.3 || (chars > 13 && !nextFits)) flush();
	});
	flush();
	out.forEach((c, i) => {
		const n = out[i + 1];
		c.end = n ? Math.min(n.start, c.end + 0.3) : c.end + 0.3;
	});
	if (out.length) out[0].start = Math.min(out[0].start, 0);
	return out;
};
const display = (w: string) => w.replace(/[.,:;…!?]+$/, '').toUpperCase();

const Captions: React.FC<{words: W[]; top: (t: number) => number; hide?: [number, number][]}> = ({words, top, hide = []}) => {
	const frame = useCurrentFrame();
	const t = frame / E4_FPS;
	const chunks = React.useMemo(() => chunkify(words), [words]);
	if (hide.some(([a, b]) => t >= a && t < b)) return null;
	const c = chunks.find((x) => t >= x.start - 0.03 && t < x.end);
	if (!c) return null;
	const k = interpolate(t, [c.start - 0.03, c.start + 0.08], [0.8, 1], clamp);
	const y = interpolate(t, [c.start - 0.03, c.start + 0.08], [18, 0], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				top: top(t),
				left: 40,
				right: 40,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: '0 22px',
				transform: `translateY(${y}px) scale(${k})`,
			}}
		>
			{c.words.map(([w], i) => (
				<span
					key={i}
					style={{
						fontFamily: SANS,
						fontWeight: 900,
						fontSize: 92,
						lineHeight: 1.08,
						color: YEL,
						WebkitTextStroke: '10px #000',
						paintOrder: 'stroke fill',
						textShadow: SHADOW,
					}}
				>
					{display(w)}
				</span>
			))}
		</div>
	);
};

// ---------- transitions ----------
// zoom-punch + whip blur + white flash right after time `at` (s, local)
const hit = (t: number, at: number) => {
	const d = t - at;
	if (d < 0 || d > 0.3) return {z: 1, blur: 0, flash: 0};
	return {
		z: interpolate(d, [0, 0.25], [1.16, 1], clamp),
		blur: interpolate(d, [0, 0.16], [9, 0], clamp),
		flash: interpolate(d, [0, 0.12], [0.45, 0], clamp),
	};
};
const Flash: React.FC<{at: number[]}> = ({at}) => {
	const frame = useCurrentFrame();
	const t = frame / E4_FPS;
	const f = Math.max(0, ...at.map((a) => hit(t, a).flash));
	return f > 0 ? <AbsoluteFill style={{background: '#fff', opacity: f, pointerEvents: 'none'}} /> : null;
};

// ---------- talking head (selfie) ----------
const Talk: React.FC<{src: string; cuts?: number[]; hits?: number[]; push?: [number, number]; muted?: boolean}> = ({
	src,
	cuts = [],
	hits = [],
	push,
	muted = false,
}) => {
	const frame = useCurrentFrame();
	const t = frame / E4_FPS;
	const seg = cuts.filter((c) => t >= c).length;
	const punch = [1, 1.1, 1.03, 1.13][seg % 4];
	const h = hits.map((a) => hit(t, a)).find((x) => x.z !== 1) ?? {z: 1, blur: 0};
	const p = push ? interpolate(t, [push[0], push[1] - 0.4, push[1]], [0, 1, 0], clamp) : 0;
	const pz = push ? interpolate(t, [push[0], push[1]], [1, 1.14], clamp) : 1;
	const inPush = push && t >= push[0] && t < push[1];
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<OffthreadVideo
				src={staticFile(src)}
				muted={muted}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					transform: `scale(${(inPush ? pz : punch) * h.z})`,
					transformOrigin: '30% 20%',
					filter: `blur(${h.blur}px) saturate(${1 - 0.35 * p}) brightness(${1 - 0.08 * p})`,
				}}
			/>
			{p > 0 && (
				<AbsoluteFill style={{background: 'radial-gradient(ellipse at 35% 30%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)', opacity: p}} />
			)}
		</AbsoluteFill>
	);
};

// ---------- b-roll (muted, fitted to its slot, punch-in on entry) ----------
const Roll: React.FC<{c: string; off?: number; use?: number; zoom?: [number, number]; pos?: string}> = ({c, off = 0, use, zoom = [1.02, 1.1], pos = '50% 50%'}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const dur = durationInFrames / E4_FPS;
	const avail = use ?? ROLL_LEN[c] - off - 0.1;
	const rate = dur > avail || use !== undefined ? avail / dur : 1;
	const z = interpolate(frame, [0, durationInFrames], zoom, clamp);
	const h = hit(frame / E4_FPS, 0);
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<OffthreadVideo
				src={staticFile(`e4/${c}.mp4`)}
				startFrom={Math.round(off * E4_FPS)}
				playbackRate={rate}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z * h.z})`, filter: `blur(${h.blur}px)`}}
			/>
			<AbsoluteFill style={{background: '#fff', opacity: h.flash}} />
		</AbsoluteFill>
	);
};

const usePop = (at: number, end?: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const a = spring({frame: frame - sec(at), fps, config: {damping: 12, stiffness: 200}});
	const o = end === undefined ? 1 : interpolate(frame, [sec(end) - 5, sec(end)], [1, 0], clamp);
	return {a, o, vis: frame >= sec(at) && (end === undefined || frame < sec(end))};
};

// ---------- hook title (big, from frame 1, line by line) ----------
const HookTitle: React.FC<{lines: string[]; end: number; top: (t: number) => number}> = ({lines, end, top}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / E4_FPS;
	if (t >= end) return null;
	return (
		<div style={{position: 'absolute', top: top(t), left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
			{lines.map((l, i) => {
				const a = i === 0 ? 1 : spring({frame: frame - 3 * i, fps, config: {damping: 12, stiffness: 220}});
				return (
					<div
						key={i}
						style={{
							background: RED,
							color: '#fff',
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: 84,
							lineHeight: 1.05,
							padding: '12px 30px 14px',
							borderRadius: 14,
							textAlign: 'center',
							boxShadow: '0 10px 30px rgba(0,0,0,0.55)',
							letterSpacing: -1,
							transform: `scale(${0.6 + 0.4 * a}) rotate(${i % 2 ? 1.5 : -1.5}deg)`,
							opacity: Math.min(1, a * 1.4),
						}}
					>
						{l}
					</div>
				);
			})}
		</div>
	);
};

// yellow highlight card
const Highlight: React.FC<{text: string; at: number; end: number; top?: number}> = ({text, at, end, top = 1330}) => {
	const {a, o, vis} = usePop(at, end);
	const frame = useCurrentFrame();
	if (!vis) return null;
	const wob = Math.sin((frame - sec(at)) / 4) * 1.2;
	return (
		<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
			<div
				style={{
					transform: `scale(${0.5 + 0.5 * a}) rotate(${-2 + wob}deg)`,
					background: YEL,
					color: '#111',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 76,
					lineHeight: 1,
					whiteSpace: 'nowrap',
					padding: '20px 40px',
					borderRadius: 16,
					border: '6px solid #111',
					boxShadow: '0 12px 34px rgba(0,0,0,0.55)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

// ---------- end card: blinking arrow to «Enviar mensagem» (no seal) ----------
const EndCard: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {a, vis} = usePop(at);
	if (!vis) return null;
	const f = frame - sec(at);
	const blink = Math.floor(f / 7) % 2 === 0 ? 1 : 0.25;
	const bob = Math.abs(Math.sin(f / 5)) * 24;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)', opacity: a}} />
			<div style={{position: 'absolute', top: 1360, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div
					style={{
						transform: `scale(${a})`,
						background: '#fff',
						color: '#111',
						fontFamily: SANS,
						fontWeight: 800,
						fontSize: 58,
						padding: '20px 48px',
						borderRadius: 18,
						boxShadow: '0 12px 30px rgba(0,0,0,0.55)',
						display: 'flex',
						alignItems: 'center',
						gap: 18,
					}}
				>
					<svg width="54" height="54" viewBox="0 0 24 24">
						<path d="M3 20.5 4.4 16A8.5 8.5 0 1 1 8 19.6Z" fill="none" stroke="#111" strokeWidth="2.2" strokeLinejoin="round" />
					</svg>
					Enviar mensagem
				</div>
				<svg
					width="170"
					height="220"
					viewBox="0 0 150 190"
					style={{marginTop: 16, transform: `translateY(${bob}px)`, opacity: a * blink, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.75))'}}
				>
					<path d="M58 0 H92 V108 H142 L75 186 L8 108 H58 Z" fill={YEL} stroke="#111" strokeWidth="7" strokeLinejoin="round" />
				</svg>
			</div>
		</AbsoluteFill>
	);
};

// ---------- body timeline (s, relative to body start) ----------
const b = (w: string, n = 0, end = false) => wt(BODY, w, n, end);
const BT = {
	festa: [b('fiquei') - 0.12, b('plastico', 0, true) + 0.35] as [number, number],
	vela: [b('vi') - 0.25, b('isso', 0, true) + 0.4] as [number, number],
	prot: [b('proteina', 1) - 0.05, b('proteina', 1) + 2.05] as [number, number],
	cart: [b('igual') - 0.05, b('trava', 0, true) + 0.15] as [number, number],
	paga: [b('so', 1) - 0.05, b('chegam', 0, true) + 0.5] as [number, number],
	end: BODY_LEN - 3.1,
};
const inside = (t: number, r: [number, number]) => t > r[0] - 0.2 && t < r[1] + 0.2;
// jump cuts at the breaths between sentences
const BODY_CUTS = BODY.filter((w, i) => i > 0 && w[1] - BODY[i - 1][2] > 0.45)
	.map((w) => w[1] - 0.05)
	.filter((t) => ![BT.festa, BT.vela, BT.cart].some((r) => inside(t, r)));

const Body: React.FC = () => (
	<AbsoluteFill>
		<Talk src="e4/talk_body.mp4" cuts={BODY_CUTS} hits={[0, BT.festa[1], BT.cart[1]]} push={BT.vela} />
		<Sequence from={sec(BT.festa[0])} durationInFrames={sec(BT.festa[1] - BT.festa[0])} layout="none">
			<AbsoluteFill>
				<Roll c="br_festa" off={0.4} use={2.6} zoom={[1.04, 1.12]} />
			</AbsoluteFill>
		</Sequence>
		<Sequence from={sec(BT.cart[0])} durationInFrames={sec(BT.cart[1] - BT.cart[0])} layout="none">
			<AbsoluteFill>
				<Roll c="br_carrinho" off={0.3} use={3.4} zoom={[1.0, 1.12]} pos="50% 70%" />
			</AbsoluteFill>
		</Sequence>
		<Highlight text="PROTEÍNA DA DOR" at={BT.prot[0]} end={BT.prot[1]} />
		<Highlight text="SÓ PAGA NA ENTREGA" at={BT.paga[0]} end={BT.paga[1]} />
		<Captions words={BODY} top={() => 1010} />
		<EndCard at={BT.end} />
		{/* sound design */}
		<Sfx at={BT.festa[0] - 0.12} s="whoosh" v={0.45} />
		<Sfx at={BT.festa[1] - 0.12} s="whoosh2" v={0.35} />
		<Sfx at={BT.vela[0]} s="lowwhoosh" v={0.35} />
		<Sfx at={BT.prot[0]} s="pop" v={0.6} />
		<Sfx at={BT.prot[0]} s="boom" v={0.25} />
		<Sfx at={BT.cart[0] - 0.12} s="whoosh" v={0.45} />
		<Sfx at={BT.cart[0] + 0.5} s="squeak" v={0.35} />
		<Sfx at={BT.cart[0] + 1.6} s="squeaks" v={0.25} />
		<Sfx at={BT.cart[1] - 0.12} s="whoosh2" v={0.35} />
		<Sfx at={BT.paga[0]} s="chime" v={0.45} />
		<Sfx at={BT.end - 0.15} s="whoosh" v={0.4} />
		<Sfx at={BT.end + 0.05} s="pop2" v={0.55} />
	</AbsoluteFill>
);

// ---------- hooks ----------
// H210: native full screen, her in the plastic chair, hand on the knee -> cut to the selfie
const H210_ROLL = wt(H210, 'com', 1) - 0.08;
const Hook210: React.FC = () => (
	<AbsoluteFill>
		<Talk src={HOOKS.h210.src} hits={[H210_ROLL]} />
		<Sequence durationInFrames={sec(H210_ROLL)} layout="none">
			<AbsoluteFill>
				<Roll c="br_cadeira" off={0} use={4.9} zoom={[1.0, 1.1]} />
			</AbsoluteFill>
		</Sequence>
		<HookTitle lines={['A FESTA INTEIRA', 'SENTADA']} end={HOOKS.h210.len} top={() => 1330} />
		<Captions words={H210} top={() => 1010} />
		<Sfx at={0} s="boom" v={0.3} />
		<Sfx at={H210_ROLL - 0.12} s="whoosh" v={0.45} />
	</AbsoluteFill>
);

// H211: split screen (helping hand on top, her below) -> full selfie
const H211_SPLIT = wt(H211, 'foi') - 0.5;
const Hook211: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / E4_FPS;
	const split = t < H211_SPLIT;
	const slide = interpolate(frame, [0, 7], [1, 0], clamp);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{split ? (
				<>
					<div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 960, overflow: 'hidden', transform: `translateY(${-slide * 960}px)`}}>
						<Sequence durationInFrames={sec(H211_SPLIT)} layout="none">
							<Roll c="br_ajuda" off={0.3} use={4.7} zoom={[1.0, 1.08]} pos="50% 60%" />
						</Sequence>
					</div>
					<div style={{position: 'absolute', top: 960, left: 0, width: 1080, height: 960, overflow: 'hidden', transform: `translateY(${slide * 960}px)`}}>
						<OffthreadVideo src={staticFile(HOOKS.h211.src)} style={{width: 1080, height: 1920}} />
					</div>
					<div style={{position: 'absolute', top: 954, left: 0, right: 0, height: 12, background: '#fff'}} />
				</>
			) : (
				<Talk src={HOOKS.h211.src} hits={[H211_SPLIT]} />
			)}
			<HookTitle lines={['PRECISAR QUE', 'TE LEVANTEM']} end={HOOKS.h211.len} top={(x) => (x < H211_SPLIT ? 712 : 1330)} />
			<Captions words={H211} top={(x) => (x < H211_SPLIT ? 1560 : 1010)} />
			<Sfx at={0} s="whoosh" v={0.45} />
			<Sfx at={0.1} s="boom" v={0.25} />
			<Sfx at={H211_SPLIT - 0.12} s="whoosh2" v={0.4} />
		</AbsoluteFill>
	);
};

// H212: deflated balloons + empty table, camera turns to her -> selfie
const H212_ROLL = wt(H212, 'eu', 0) - 0.08;
const Hook212: React.FC = () => (
	<AbsoluteFill>
		<Talk src={HOOKS.h212.src} hits={[H212_ROLL]} />
		<Sequence durationInFrames={sec(H212_ROLL)} layout="none">
			<AbsoluteFill>
				<Roll c="br_mesa" off={0} use={5.0} zoom={[1.0, 1.06]} />
			</AbsoluteFill>
		</Sequence>
		<HookTitle lines={['O QUE NINGUÉM', 'CONTA']} end={HOOKS.h212.len} top={() => 1330} />
		<Captions words={H212} top={() => 1010} />
		<Sfx at={0} s="boom" v={0.3} />
		<Sfx at={H212_ROLL - 0.12} s="whoosh" v={0.45} />
	</AbsoluteFill>
);

const HOOK_COMP: Record<HookId, React.FC> = {h210: Hook210, h211: Hook211, h212: Hook212};

const E4: React.FC<{hook: HookId}> = ({hook}) => {
	const HookC = HOOK_COMP[hook];
	const hl = sec(HOOKS[hook].len);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Sequence durationInFrames={hl}>
				<HookC />
			</Sequence>
			<Sequence from={hl}>
				<Body />
			</Sequence>
			{/* hook -> body: whoosh + punch on the straight cut */}
			<Sequence from={hl} durationInFrames={sec(0.4)}>
				<Flash at={[0]} />
			</Sequence>
			<Sfx at={hl / E4_FPS - 0.12} s="whoosh2" v={0.3} />
			{/* quiet veranda evening ambience under everything */}
			<Audio src={staticFile('e4/sfx/birds.mp3')} volume={0.05} loop />
		</AbsoluteFill>
	);
};

export const E4H210: React.FC = () => <E4 hook="h210" />;
export const E4H211: React.FC = () => <E4 hook="h211" />;
export const E4H212: React.FC = () => <E4 hook="h212" />;
