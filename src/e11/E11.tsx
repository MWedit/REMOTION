import React from 'react';
import {
	AbsoluteFill,
	OffthreadVideo,
	Sequence,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {SANS} from '../troca/style';
import {BODY, H198, H199, H200, type W} from './words';

// E11 "3 erros com o joelho" — UGC talking head, 9:16, staged persona (ENCENAÇÃO).
// Hook (H198 / H199 / H200) + shared body + CTA. Captions only. No product on screen.
export const E11_FPS = 30;
const sec = (s: number) => Math.round(s * E11_FPS);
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
// time of the n-th occurrence of a word (start, or end)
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

// ---------- media lengths (s) ----------
const HOOKS = {
	h198: {src: 'e11/talk_h198b.mp4', words: H198, len: H198[H198.length - 1][2] + 0.25},
	h199: {src: 'e11/talk_h199.mp4', words: H199, len: H199[H199.length - 1][2] + 0.2},
	h200: {src: 'e11/talk_h200.mp4', words: H200, len: H200[H200.length - 1][2] + 0.25},
};
type HookId = keyof typeof HOOKS;
const BODY_VIDEO_LEN = 125.86;
export const BODY_LEN = BODY_VIDEO_LEN - 0.05;
export const e11Duration = (h: HookId) => sec(HOOKS[h].len) + sec(BODY_LEN);

const ROLL_LEN: Record<string, number> = {br_joelho: 8.0, br_ziper: 5.2, br_cadeira: 5.2, br_relogio: 5.2};

// ---------- captions: 2 yellow words, centre ----------
const FUNC = new Set(['e', 'o', 'a', 'os', 'as', 'no', 'na', 'de', 'da', 'do', 'que', 'em', 'um', 'uma', 'pra', 'com', 'se', 'nem', 'eu', 'meu', 'seu', 'ele', 'ela', 'por', 'mais', 'tem', 'era', 'te']);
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
		// short function words lean on the next word
		const nextFits = next && chars + next[0].length < 15;
		// never leave a dangling article/preposition at the end of a chunk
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

const display = (w: string) =>
	w
		.replace(/[.,:;…!?]+$/, '')
		.replace(/^seis$/i, '6')
		.toUpperCase();

const Captions: React.FC<{words: W[]; top: (t: number) => number; hide?: [number, number][]; size?: number}> = ({
	words,
	top,
	hide = [],
	size = 92,
}) => {
	const frame = useCurrentFrame();
	const t = frame / E11_FPS;
	const chunks = React.useMemo(() => chunkify(words), [words]);
	if (hide.some(([a, b]) => t >= a && t < b)) return null;
	const c = chunks.find((x) => t >= x.start - 0.03 && t < x.end);
	if (!c) return null;
	const k = interpolate(t, [c.start - 0.03, c.start + 0.08], [0.85, 1], clamp);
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
				transform: `scale(${k})`,
			}}
		>
			{c.words.map(([w], i) => (
				<span
					key={i}
					style={{
						fontFamily: SANS,
						fontWeight: 900,
						fontSize: size,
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

// ---------- talking head (jump-cut punch-ins at sentence breaks) ----------
const Talk: React.FC<{src: string; cuts?: number[]; pos?: string; muted?: boolean; startFrom?: number}> = ({
	src,
	cuts = [],
	pos = '50% 30%',
	muted = false,
	startFrom = 0,
}) => {
	const frame = useCurrentFrame();
	const t = frame / E11_FPS;
	const seg = cuts.filter((c) => t >= c).length;
	const punch = [1, 1.12, 1.04, 1.16][seg % 4];
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<OffthreadVideo
				src={staticFile(src)}
				muted={muted}
				startFrom={startFrom}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					objectPosition: pos,
					transform: `scale(${punch})`,
					transformOrigin: '50% 22%',
				}}
			/>
		</AbsoluteFill>
	);
};

// ---------- b-roll (muted, fitted to its slot) ----------
const Roll: React.FC<{c: string; off?: number; use?: number; zoom?: [number, number]; pos?: string}> = ({
	c,
	off = 0,
	use,
	zoom = [1.02, 1.1],
	pos = '50% 50%',
}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const dur = durationInFrames / E11_FPS;
	const avail = use ?? ROLL_LEN[c] - off - 0.1;
	const rate = dur > avail || use !== undefined ? avail / dur : 1;
	const z = interpolate(frame, [0, durationInFrames], zoom, clamp);
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<OffthreadVideo
				src={staticFile(`e11/${c}.mp4`)}
				startFrom={Math.round(off * E11_FPS)}
				playbackRate={rate}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`}}
			/>
		</AbsoluteFill>
	);
};

const usePop = (at: number, end?: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const a = spring({frame: frame - sec(at), fps, config: {damping: 13, stiffness: 190}});
	const o = end === undefined ? 1 : interpolate(frame, [sec(end) - 4, sec(end)], [1, 0], clamp);
	return {a, o, vis: frame >= sec(at) && (end === undefined || frame < sec(end))};
};

// ---------- hook title (big, from frame 1) ----------
const HookTitle: React.FC<{lines: string[]; end: number; top: (t: number) => number}> = ({lines, end, top}) => {
	const frame = useCurrentFrame();
	const t = frame / E11_FPS;
	if (t >= end) return null;
	const k = interpolate(frame, [0, 5], [0.9, 1], clamp);
	return (
		<div style={{position: 'absolute', top: top(t), left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, transform: `scale(${k})`}}>
			{lines.map((l, i) => (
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
					}}
				>
					{l}
				</div>
			))}
		</div>
	);
};

// ---------- error counter (corner) ----------
type Err = {n: number; label: string[]; at: number};
const Counter: React.FC<{errs: Err[]; end: number}> = ({errs, end}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / E11_FPS;
	if (t < errs[0].at || t >= end) return null;
	const cur = [...errs].reverse().find((e) => t >= e.at)!;
	const a = spring({frame: frame - sec(cur.at), fps, config: {damping: 11, stiffness: 200}});
	const labelOn = t < cur.at + 3.6;
	const lo = interpolate(t, [cur.at + 3.3, cur.at + 3.6], [1, 0], clamp);
	const fade = interpolate(frame, [sec(end) - 5, sec(end)], [1, 0], clamp);
	return (
		<div style={{position: 'absolute', top: 210, right: 44, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', opacity: fade}}>
			<div style={{display: 'flex', gap: 12, marginBottom: 14}}>
				{[1, 2, 3].map((n) => (
					<div
						key={n}
						style={{
							width: n === cur.n ? 150 : 58,
							height: n === cur.n ? 150 : 58,
							alignSelf: 'center',
							borderRadius: 999,
							background: n === cur.n ? YEL : n < cur.n ? 'rgba(255,229,0,0.55)' : 'rgba(0,0,0,0.45)',
							border: '6px solid #111',
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: n === cur.n ? 112 : 34,
							color: n === cur.n ? '#111' : '#fff',
							transform: n === cur.n ? `scale(${0.4 + 0.6 * a})` : undefined,
							boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
						}}
					>
						{n}
					</div>
				))}
			</div>
			{labelOn && (
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, opacity: lo}}>
					{cur.label.map((l, i) => (
						<div
							key={i}
							style={{
								background: '#111',
								color: YEL,
								fontFamily: SANS,
								fontWeight: 900,
								fontSize: 60,
								lineHeight: 1.05,
								padding: '8px 20px 10px',
								borderRadius: 12,
								transform: `translateX(${(1 - a) * 260}px)`,
							}}
						>
							{l}
						</div>
					))}
				</div>
			)}
		</div>
	);
};

// yellow highlight card (PROTEÍNA DA DOR)
const Highlight: React.FC<{text: string; at: number; end: number; top?: number}> = ({text, at, end, top = 1330}) => {
	const {a, o, vis} = usePop(at, end);
	if (!vis) return null;
	return (
		<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
			<div
				style={{
					transform: `scale(${0.55 + 0.45 * a}) rotate(-2deg)`,
					background: YEL,
					color: '#111',
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 88,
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

// small fixed safety banner
const Banner: React.FC<{text: string; at: number; end: number}> = ({text, at, end}) => {
	const frame = useCurrentFrame();
	const t = frame / E11_FPS;
	if (t < at || t >= end) return null;
	const o = Math.min(interpolate(frame, [sec(at), sec(at) + 6], [0, 1], clamp), interpolate(frame, [sec(end) - 6, sec(end)], [1, 0], clamp));
	return (
		<div style={{position: 'absolute', top: 1540, left: 70, right: 70, display: 'flex', justifyContent: 'center', opacity: o}}>
			<div
				style={{
					background: 'rgba(255,255,255,0.94)',
					color: '#1a1a1a',
					fontFamily: SANS,
					fontWeight: 700,
					fontSize: 38,
					lineHeight: 1.25,
					padding: '14px 26px',
					borderRadius: 14,
					textAlign: 'center',
					borderLeft: `10px solid ${RED}`,
					boxShadow: '0 8px 22px rgba(0,0,0,0.4)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

// ---------- end card: blinking arrow to «Enviar mensagem» + ENCENAÇÃO seal ----------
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
			<div
				style={{
					position: 'absolute',
					top: 70,
					left: 44,
					opacity: a,
					background: 'rgba(0,0,0,0.55)',
					color: '#fff',
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 30,
					letterSpacing: 3,
					padding: '6px 16px',
					borderRadius: 8,
					border: '2px solid rgba(255,255,255,0.7)',
				}}
			>
				ENCENAÇÃO
			</div>
		</AbsoluteFill>
	);
};

// ---------- body timeline (seconds, relative to body start) ----------
const b = (w: string, n = 0, end = false) => wt(BODY, w, n, end);
const SENT_CUTS = BODY.filter((_w, i) => i > 0 && /[.]$/.test(BODY[i - 1][0])).map((w) => w[1] - 0.04);
// end time of the sentence that contains time t
const sentenceEnd = (t: number) => BODY.find((w) => w[1] >= t && /[.!?]$/.test(w[0]))![2];
const BT = {
	knee: [b('artrose') - 0.15, b('tempo', 0) - 0.1] as [number, number],
	err1: b('primeiro', 0) - 0.1,
	zip: [b('igual') - 0.05, b('meio,', 0, true) + 0.12] as [number, number],
	err2: b('segundo') - 0.1,
	err3: b('terceiro,') - 0.1,
	errEnd: b('depois', 0) - 0.15,
	prot: [b('proteina', 1) - 0.05, b('proteina', 1) + 2.05] as [number, number],
	banner: [b('largar') - 0.6, sentenceEnd(b('largar')) + 0.5] as [number, number],
	chair: [b('levantei') - 0.1, b('mesa.', 0, true) + 0.15] as [number, number],
	end: Math.min(b('equipe') - 0.2, BODY_LEN - 3.1),
};

const Body: React.FC = () => {
	const cuts = SENT_CUTS.filter((c) => !(c > BT.zip[0] && c < BT.zip[1]));
	return (
		<AbsoluteFill>
			<Talk src="e11/talk_body.mp4" cuts={cuts} />
			{/* b-roll inside the first 20 s: knee over trousers while she introduces the artrose */}
			<Sequence from={sec(BT.knee[0])} durationInFrames={sec(BT.knee[1] - BT.knee[0])} layout="none">
				<AbsoluteFill>
					<Roll c="br_joelho" off={1.0} zoom={[1.05, 1.14]} />
				</AbsoluteFill>
			</Sequence>
			{/* editor note 2: stuck zipper */}
			<Sequence from={sec(BT.zip[0])} durationInFrames={sec(BT.zip[1] - BT.zip[0])} layout="none">
				<AbsoluteFill>
					<Roll c="br_ziper" off={0.2} use={3.0} zoom={[1.02, 1.1]} pos="50% 45%" />
				</AbsoluteFill>
			</Sequence>
			{/* editor note 7: stands up without leaning on the table */}
			<Sequence from={sec(BT.chair[0])} durationInFrames={sec(BT.chair[1] - BT.chair[0])} layout="none">
				<AbsoluteFill>
					<Roll c="br_cadeira" off={0.6} use={3.6} zoom={[1.0, 1.05]} pos="50% 60%" />
				</AbsoluteFill>
			</Sequence>
			<Counter
				errs={[
					{n: 1, label: ['FORÇAR'], at: BT.err1},
					{n: 2, label: ['REMÉDIO', 'TODO DIA'], at: BT.err2},
					{n: 3, label: ['ESPERAR', 'PIORAR'], at: BT.err3},
				]}
				end={BT.errEnd}
			/>
			<Highlight text="PROTEÍNA DA DOR" at={BT.prot[0]} end={BT.prot[1]} />
			<Banner text="Não largue nenhum remédio sem falar com o seu médico." at={BT.banner[0]} end={BT.banner[1]} />
			<Captions words={BODY} top={() => 1010} />
			<EndCard at={BT.end} />
		</AbsoluteFill>
	);
};

// ---------- hooks ----------
const Hook198: React.FC = () => (
	<AbsoluteFill>
		<Talk src={HOOKS.h198.src} />
		<HookTitle lines={['3 ERROS COM', 'O JOELHO']} end={HOOKS.h198.len} top={() => 1330} />
		{/* first sentence is the title itself; word captions start after the raised fingers */}
		<Captions words={H198} top={() => 1010} hide={[[0, wt(H198, 'com', 1)]]} />
	</AbsoluteFill>
);

const H199_SPLIT = wt(H199, 'porque') - 0.05;
const Hook199: React.FC = () => {
	const frame = useCurrentFrame();
	const split = frame < sec(H199_SPLIT);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{split ? (
				<>
					<div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 960, overflow: 'hidden'}}>
						<Sequence durationInFrames={sec(H199_SPLIT)} layout="none">
							<Roll c="br_joelho" off={0} zoom={[1.0, 1.08]} pos="50% 62%" />
						</Sequence>
					</div>
					<div style={{position: 'absolute', top: 960, left: 0, width: 1080, height: 960, overflow: 'hidden'}}>
						<OffthreadVideo
							src={staticFile(HOOKS.h199.src)}
							style={{width: 1080, height: 1920, transform: 'translateY(-150px)'}}
						/>
					</div>
					<div style={{position: 'absolute', top: 954, left: 0, right: 0, height: 12, background: '#fff'}} />
				</>
			) : (
				<Talk src={HOOKS.h199.src} />
			)}
			<HookTitle lines={['NÃO FAZ O QUE', 'EU FIZ']} end={HOOKS.h199.len} top={(t) => (t < H199_SPLIT ? 712 : 1330)} />
			<Captions words={H199} top={(t) => (t < H199_SPLIT ? 1560 : 1010)} />
		</AbsoluteFill>
	);
};

const H200_CLOCK = 2.0;
const Hook200: React.FC = () => (
	<AbsoluteFill>
		<Talk src={HOOKS.h200.src} />
		<Sequence durationInFrames={sec(H200_CLOCK)} layout="none">
			<AbsoluteFill>
				<Roll c="br_relogio" off={0.6} use={2.0} zoom={[1.0, 1.06]} />
			</AbsoluteFill>
		</Sequence>
		<HookTitle lines={['6 DA MANHÃ,', 'JOELHO TRAVADO']} end={HOOKS.h200.len} top={() => 1330} />
		<Captions words={H200} top={() => 1010} />
	</AbsoluteFill>
);

const HOOK_COMP: Record<HookId, React.FC> = {h198: Hook198, h199: Hook199, h200: Hook200};

const E11: React.FC<{hook: HookId}> = ({hook}) => {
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
		</AbsoluteFill>
	);
};

export const E11H198: React.FC = () => <E11 hook="h198" />;
export const E11H199: React.FC = () => <E11 hook="h199" />;
export const E11H200: React.FC = () => <E11 hook="h200" />;
