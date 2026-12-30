import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {SEG, type W} from './words';

export const FEIRA_FPS = 30;
const F = (s: number) => Math.round(s * FEIRA_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const D = 'feira';
const MUSIC = 0.07;

type Hook = 'H317' | 'H318' | 'H319';
type Clip = {src: string; from: number; rate?: number; zoom?: number; origin?: string};
type Overlay = {at: number; to: number; el: (len: number) => React.ReactNode}; // seconds inside the part
type Sfx = {src: string; at: number; pk: number; v: number; len?: number}; // `at` is where the peak (pk seconds into the file) lands
type Part = {
	seg: string;
	lead?: number; // room before the voice
	tail?: number; // room after the voice
	voiceOnly?: boolean; // no talking take under it, the overlays fill the frame
	origin?: string; // punch-in centre
	cam?: [number, number][]; // [from second, scale] dry punch-ins
	over?: Overlay[];
	sfx?: Sfx[];
};

const at = (seg: string, w: string, n = 0) => {
	const hit = SEG[seg].words.filter((x) => x[0] === w)[n];
	if (!hit) throw new Error(`word not found: ${seg} ${w} #${n}`);
	return hit[1];
};

// ---------- lettering ----------
const box: React.CSSProperties = {fontFamily: 'CeraMont', fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1, borderRadius: 14, boxShadow: '0 10px 26px rgba(0,0,0,0.45)'};
const Label: React.FC<{top: number; lines: {t: string; size: number; bg: string; fg: string; delay?: number}[]; still?: boolean}> = ({top, lines, still}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			{lines.map((l, k) => {
				const p = still ? 1 : spring({frame: f - F(l.delay ?? 0), fps: FEIRA_FPS, config: {damping: 14}, durationInFrames: 12});
				return (
					<div key={k} style={{...box, fontSize: l.size, background: l.bg, color: l.fg, padding: '16px 32px', marginTop: k ? -4 : 0, opacity: Math.min(1, p * 2), transform: `scale(${0.7 + 0.3 * p})`}}>{l.t}</div>
				);
			})}
		</div>
	);
};
const Y = {bg: '#ffd21f', fg: '#111'};
const K = {bg: '#111', fg: '#fff'};
const White = {bg: '#fff', fg: '#111'};

// name and age under each person
const Name: React.FC<{t: string}> = ({t}) => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 1335, textAlign: 'center'}}>
		<span style={{fontFamily: 'CeraMont', fontWeight: 700, fontSize: 40, color: '#111', background: 'rgba(255,255,255,0.94)', borderRadius: 10, padding: '8px 24px'}}>{t}</span>
	</div>
);

// ---------- captions: big, white, black outline ----------
const phrases = (words: W[]) => {
	const out: W[][] = [[]];
	words.forEach((w, k) => {
		const cur = out[out.length - 1];
		cur.push(w);
		const next = words[k + 1];
		if (!next) return;
		const len = cur.map((x) => x[0]).join(' ').length;
		const rest = words.slice(k + 1).findIndex((x) => /[,.:?]$/.test(x[0])) + 1;
		if (/[,.:?]$/.test(w[0]) || (len + next[0].length > 24 && rest !== 1) || len > 30) out.push([]);
	});
	// a phrase never ends on a loose small word (a, o, de, que)
	out.forEach((p, k) => {
		while (out[k + 1] && p.length > 1 && /^\p{L}{1,3}$/u.test(p[p.length - 1][0])) out[k + 1].unshift(p.pop() as W);
	});
	return out;
};
const Captions: React.FC<{words: W[]; lead: number; end: number}> = ({words, lead, end}) => {
	const f = useCurrentFrame();
	const ps = phrases(words);
	const k = ps.findIndex((p, i) => f >= (i ? F(p[0][1] + lead) : 0) && f < (ps[i + 1] ? F(ps[i + 1][0][1] + lead) : F(end)));
	if (k < 0) return null;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 1420, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', textWrap: 'balance', fontFamily: 'CeraMont', fontWeight: 900, fontSize: 78, lineHeight: 1.1, color: '#fff', WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', strokeLinejoin: 'round'} as React.CSSProperties}>
			<div>{ps[k].map((w) => w[0]).join(' ')}</div>
		</div>
	);
};

const Take: React.FC<Clip> = ({src, from, rate = 1, zoom = 1, origin = '50% 50%'}) => (
	<AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: origin}}>
		<OffthreadVideo src={staticFile(`${D}/i/${src}.mp4`)} muted startFrom={F(from)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
	</AbsoluteFill>
);

// the four hands at once
const Split: React.FC = () => (
	<AbsoluteFill style={{background: '#fff'}}>
		{(['m1', 'm2', 'm3', 'm4'] as const).map((src, k) => (
			<div key={src} style={{position: 'absolute', left: k % 2 ? 544 : 0, top: k > 1 ? 964 : 0, width: 536, height: 956, overflow: 'hidden'}}>
				<OffthreadVideo src={staticFile(`${D}/i/${src}.mp4`)} muted startFrom={F(0.4)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</div>
		))}
	</AbsoluteFill>
);

// final card: real box over the blurred market, offer and arrow down to the button
const Final: React.FC = () => {
	const f = useCurrentFrame();
	const p = spring({frame: f, fps: FEIRA_FPS, config: {damping: 15}});
	const bob = Math.sin((f / FEIRA_FPS) * Math.PI * 3) * 16;
	const offer = at('s7', 'preço');
	return (
		<AbsoluteFill>
			<Img src={staticFile(`${D}/i/fundo.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.45) 100%)'}} />
			<Img src={staticFile('agulha/box.png')} style={{position: 'absolute', left: '50%', top: 170, height: 860, transform: `translateX(-50%) translateY(${(1 - p) * 220}px) scale(${interpolate(f, [0, 200], [1, 1.04])})`, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.55))'}} />
			<Sequence from={F(offer)}>
				<Label top={1085} lines={[{t: 'PREÇO DE LANÇAMENTO', size: 72, ...Y}, {t: 'SÓ POR ESTA PÁGINA', size: 60, ...K, delay: at('s7', 'só') - offer}]} />
				<svg width={130} height={150} viewBox="0 0 150 170" style={{position: 'absolute', left: 475, top: 1640 + bob}}>
					<path d="M75 8 V130 M18 82 L75 146 L132 82" fill="none" stroke="#111" strokeWidth={42} strokeLinecap="round" strokeLinejoin="round" />
					<path d="M75 8 V130 M18 82 L75 146 L132 82" fill="none" stroke="#ffd21f" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			</Sequence>
		</AbsoluteFill>
	);
};

// ---------- cut list ----------
const pop = (t: number): Sfx => ({src: 'sfx_heitor/scroll.mp3', at: t + 0.04, pk: 0.26, v: 0.17, len: 0.7});
const hit = (t: number): Sfx => ({src: 'sfx_heitor/impact_bass.mp3', at: t + 0.04, pk: 0.08, v: 0.2, len: 1.2});
const chime = (t: number): Sfx => ({src: 'sfx_heitor/magic_spells_-_chime_bells__delight_win_ding.mp3', at: t + 0.1, pk: 2.42, v: 0.4, len: 4});
const swish = (t: number): Sfx => ({src: 'sfx_heitor/whoosh_two.mp3', at: t + 0.12, pk: 0.52, v: 0.42, len: 1.1});
const clip = (c: Clip) => () => <Take {...c} />;
const label = (top: number, lines: React.ComponentProps<typeof Label>['lines'], still = false) => () => <Label still={still} top={top} lines={lines} />;
// hands of H318: half a second each, then a second pass
const HANDS: [number, number, Clip][] = [
	[0, 0.5, {src: 'm1', from: 0.3}],
	[0.5, 1, {src: 'm2', from: 0.3}],
	[1, 1.5, {src: 'm3', from: 0.3}],
	[1.5, 2, {src: 'm4', from: 0.6}],
	[2, 2.6, {src: 'm1', from: 2.6, zoom: 1.25, origin: '40% 30%'}],
	[2.6, 3.2, {src: 'm2', from: 3, zoom: 1.25, origin: '40% 60%'}],
	[3.2, 3.8, {src: 'm3', from: 1, zoom: 1.2, origin: '40% 60%'}],
	[3.8, 4.45, {src: 'm4', from: 2.6, zoom: 1.25, origin: '45% 40%'}],
	[4.45, 99, {src: 'm1', from: 1.2, zoom: 1.4, origin: '45% 25%'}],
];

const HOOK: Record<Hook, Part> = {
	H317: {
		seg: 'h317',
		lead: 0.03,
		voiceOnly: true,
		over: [
			{at: 0, to: 99, el: clip({src: 'mic', from: 0.1, rate: 0.86})},
			{at: 0, to: 99, el: label(1155, [{t: 'O QUE A SUA MÃO', size: 78, ...Y}, {t: 'PAROU DE FAZER?', size: 88, ...K}], true)},
		],
	},
	H318: {
		seg: 'h318',
		lead: 0.03,
		voiceOnly: true,
		over: [
			...HANDS.map(([a, b, c]) => ({at: a, to: b, el: clip(c)})),
			{at: 0, to: 99, el: label(180, [{t: 'A MESMA', size: 92, ...Y}, {t: 'RESPOSTA', size: 104, ...K}], true)},
		],
		sfx: HANDS.slice(1).map(([a]) => pop(a - 0.03)),
	},
	H319: {
		seg: 'h319',
		lead: 0.03,
		tail: 0.2,
		cam: [[0, 1], [at('h319', 'faz') - 0.06, 1.1], [at('h319', 'E') - 0.06, 1.24]],
		over: [{at: at('h319', 'E'), to: 99, el: label(1245, [{t: 'E PIORA', size: 120, ...Y}])}],
		sfx: [hit(at('h319', 'E')), pop(at('h319', 'E'))],
	},
};
const BODY: Part[] = [
	{seg: 'n', over: [{at: 0, to: 99, el: () => <Name t="Dona Neide, 66" />}], sfx: [swish(-0.1)]},
	{seg: 'j', over: [{at: 0, to: 99, el: () => <Name t="Seu Jair, 62" />}], sfx: [swish(-0.1)]},
	{seg: 'c', over: [{at: 0, to: 99, el: () => <Name t="Dona Cida, 70" />}], sfx: [swish(-0.1)]},
	{seg: 'p', tail: 0.2, over: [{at: 0, to: 99, el: () => <Name t="Seu Paulo, 58" />}], sfx: [swish(-0.1)]},
	{
		seg: 's1',
		voiceOnly: true,
		over: [
			{at: 0, to: 99, el: () => <Split />},
			{at: at('s1', 'girar'), to: 99, el: label(890, [{t: 'GIRAR · APERTAR', size: 96, ...Y}])},
		],
		sfx: [pop(0), pop(at('s1', 'girar'))],
	},
	{seg: 's2', cam: [[0, 1.04], [at('s2', 'foi') - 0.06, 1.16]]},
	{
		seg: 's2b',
		voiceOnly: true,
		tail: 0.35,
		over: [
			{at: 0, to: at('s2b', 'ou'), el: clip({src: 'passa', from: 0.75, rate: 1.1})},
			{at: at('s2b', 'ou'), to: 99, el: clip({src: 'mesa', from: 1.9, rate: 1.35, zoom: 1.2, origin: '30% 65%'})},
		],
		sfx: [swish(-0.05), swish(at('s2b', 'ou') - 0.1)],
	},
	{
		seg: 's3',
		cam: [[0, 1], [at('s3', 'A', 1) - 0.06, 1.14], [at('s3', 'porque') - 0.06, 1.28]],
		over: [
			{at: at('s3', 'aí'), to: at('s3', 'poupa'), el: label(1160, [{t: 'POUPAR A MÃO', size: 84, ...White}, {t: 'É O PIOR', size: 96, ...Y}])},
			{at: at('s3', 'endurece'), to: 99, el: label(1160, [{t: 'ENDURECE', size: 96, ...Y}, {t: 'ANTES DE ENFRAQUECER', size: 66, ...White}])},
		],
		sfx: [hit(at('s3', 'aí')), pop(at('s3', 'aí')), pop(at('s3', 'endurece'))],
	},
	{seg: 's4', origin: '46% 48%', cam: [[0, 1], [at('s4', 'uma') - 0.06, 1.18], [at('s4', 'e', 1) - 0.06, 1.04]], sfx: [swish(-0.1)]},
	{seg: 's5', cam: [[0, 1.06], [at('s5', 'poupar') - 0.06, 1.18]]},
	{seg: 's6', tail: 0.02, cam: [[0, 1]]},
	{seg: 's7', voiceOnly: true, tail: 1, over: [{at: 0, to: 99, el: () => <Final />}], sfx: [swish(-0.1), pop(at('s7', 'preço')), chime(at('s7', 'preço')), pop(at('s7', 'só'))]},
];

const LEAD = 0.06;
const TAIL = 0.12;
const layout = (hook: Hook) => {
	let t = 0;
	return [HOOK[hook], ...BODY].map((p) => {
		const lead = p.lead ?? LEAD;
		const len = lead + SEG[p.seg].len + (p.tail ?? TAIL);
		const start = t;
		t += len;
		return {p, lead, start, len};
	});
};
export const feiraDuration = (hook: Hook) => {
	const l = layout(hook);
	return F(l[l.length - 1].start + l[l.length - 1].len);
};

const PartView: React.FC<{p: Part; lead: number; len: number}> = ({p, lead, len}) => {
	const f = useCurrentFrame();
	const s = SEG[p.seg];
	const from = Math.max(0, s.at - lead);
	const scale = [...(p.cam ?? [])].reverse().find(([a]) => f >= F(a ? a + lead : 0))?.[1] ?? 1;
	return (
		<AbsoluteFill>
			{p.voiceOnly ? null : (
				<AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: p.origin ?? '48% 28%'}}>
					<Take src={s.track} from={from} />
				</AbsoluteFill>
			)}
			{(p.over ?? []).map((o, k) => {
				const a = o.at ? o.at + lead : 0;
				const b = Math.min(len, o.to + lead);
				return (
					<Sequence key={k} from={F(a)} durationInFrames={Math.max(1, F(b) - F(a))}>
						{o.el(b - a)}
					</Sequence>
				);
			})}
			<Captions words={s.words} lead={lead} end={lead + s.len + 0.1} />
			<Audio src={staticFile(`${D}/t_${s.track}.mp3`)} startFrom={F(from)} volume={(x) => interpolate(x, [0, 1, F(len) - 2, F(len)], [0, 1, 1, 0], clamp)} />
			{(p.sfx ?? []).map((x, k) => {
				const st = F(x.at + lead - x.pk);
				const n = F(x.len ?? 1.2) + Math.min(0, st);
				return (
					<Sequence key={`s${k}`} from={Math.max(0, st)} durationInFrames={n}>
						<Audio src={staticFile(x.src)} startFrom={Math.max(0, -st)} volume={(q) => x.v * interpolate(q, [n - 6, n], [1, 0], clamp)} />
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};

export const Feira: React.FC<{hook: Hook}> = ({hook}) => {
	const parts = layout(hook);
	const total = feiraDuration(hook);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{parts.map(({p, lead, start, len}, k) => (
				<Sequence key={k} from={F(start)} durationInFrames={F(start + len) - F(start)}>
					<PartView p={p} lead={lead} len={len} />
				</Sequence>
			))}
			<Audio loop src={staticFile(`${D}/sfx/feira.mp3`)} volume={(f) => interpolate(f, [0, 4, total - 12, total], [0, 0.14, 0.14, 0], clamp)} />
			<Audio src={staticFile('trilhas/15_evgeny_bardyuzha_dream_family.mp3')} volume={(f) => interpolate(f, [0, 8, total - 20, total], [0, MUSIC, MUSIC, 0], clamp)} />
		</AbsoluteFill>
	);
};

export const FeiraH317: React.FC = () => <Feira hook="H317" />;
export const FeiraH318: React.FC = () => <Feira hook="H318" />;
export const FeiraH319: React.FC = () => <Feira hook="H319" />;
