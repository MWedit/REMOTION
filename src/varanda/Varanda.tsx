import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {SEG, type W} from './words';

export const VAR_FPS = 30;
const F = (s: number) => Math.round(s * VAR_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const D = 'varanda';

type Hook = 'H230' | 'H231' | 'H232';
type Clip = {src: string; from: number; rate?: number; zoom?: number; origin?: string};
type Overlay = {at: number; to: number; el: (len: number) => React.ReactNode}; // seconds inside the part
type Part = {
	seg: string;
	lead?: number; // room before the voice
	tail?: number; // room after the voice
	page?: number; // second the white article comes in: captions get a dark plate
	cam: [number, number][]; // [from second, scale] dry punch-ins
	over?: Overlay[];
	sfx?: {src: string; at: number; v: number}[];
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
				const p = still ? 1 : spring({frame: f - F(l.delay ?? 0), fps: VAR_FPS, config: {damping: 14}, durationInFrames: 12});
				return (
					<div key={k} style={{...box, fontSize: l.size, background: l.bg, color: l.fg, padding: '16px 32px', marginTop: k ? -4 : 0, opacity: Math.min(1, p * 2), transform: `scale(${0.7 + 0.3 * p})`}}>{l.t}</div>
				);
			})}
		</div>
	);
};
const Y = {bg: '#ffd21f', fg: '#111'};
const K = {bg: '#111', fg: '#fff'};
const HookLabel: React.FC<{top: number}> = ({top}) => <Label still top={top} lines={[{t: 'O QUE EU GASTEI', size: 78, ...Y}, {t: 'ESCONDIDO.', size: 98, ...K}]} />;
const chest = (lines: React.ComponentProps<typeof Label>['lines'], top = 960) => <Label top={top} lines={lines} />;
// over the notebook inserts the label sits high; back on his face it sits on the chest
const high = (t: string) => chest([{t, size: 92, ...Y}], 330);
const low = (t: string) => <Label still top={930} lines={[{t, size: 92, ...Y}]} />;

// ---------- captions: short white phrases, lower third ----------
const phrases = (words: W[]) => {
	const out: W[][] = [[]];
	words.forEach((w, k) => {
		const cur = out[out.length - 1];
		cur.push(w);
		const next = words[k + 1];
		if (!next) return;
		const len = cur.map((x) => x[0]).join(' ').length;
		const rest = words.slice(k + 1).findIndex((x) => /[,.:]$/.test(x[0])) + 1;
		if (/[,.:]$/.test(w[0]) || (len + next[0].length > 25 && rest !== 1) || len > 32) out.push([]);
	});
	return out;
};
const Captions: React.FC<{words: W[]; lead: number; end: number; page?: number}> = ({words, lead, end, page = 999}) => {
	const f = useCurrentFrame();
	const ps = phrases(words);
	const k = ps.findIndex((p, i) => f >= (i ? F(p[0][1] + lead) : 0) && f < (ps[i + 1] ? F(ps[i + 1][0][1] + lead) : F(end)));
	if (k < 0) return null;
	return (
		<div style={{position: 'absolute', left: 20, right: 20, top: 1480, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: 'CeraMont', fontWeight: 700, fontSize: 46, lineHeight: 1.2, color: '#fff', textShadow: '0 0 6px rgba(0,0,0,0.95), 0 2px 10px rgba(0,0,0,0.85), 0 0 22px rgba(0,0,0,0.6)'}}>
			<span style={f >= F(page + lead) ? {background: 'rgba(0,0,0,0.82)', borderRadius: 12, padding: '8px 20px'} : undefined}>{ps[k].map((w) => w[0]).join(' ')}</span>
		</div>
	);
};

// ---------- article (stand-in until the recording of the real page arrives) ----------
const ink: React.CSSProperties = {fontFamily: 'CeraMont', color: '#1c1c1c'};
const ease = (x: number) => x * x * (3 - 2 * x);
const Gaveta: React.FC = () => (
	<svg viewBox="0 0 960 560" style={{display: 'block', width: '100%', borderRadius: 28, background: '#ece6d6'}}>
		<rect x={130} y={70} width={700} height={420} rx={18} fill="#a9754a" />
		<rect x={160} y={100} width={640} height={160} rx={10} fill="#8d5d38" />
		<rect x={160} y={300} width={640} height={160} rx={10} fill="#8d5d38" />
		<rect x={120} y={120} width={720} height={150} rx={12} fill="#c18a5b" />
		<rect x={430} y={182} width={100} height={22} rx={11} fill="#4a2f1b" />
		<rect x={430} y={368} width={100} height={22} rx={11} fill="#4a2f1b" />
	</svg>
);
const Materia: React.FC<{scroll?: [number, number, number][]; offer?: number}> = ({scroll = [], offer}) => {
	const f = useCurrentFrame();
	const y = scroll.reduce((acc, [a, b, d]) => acc + interpolate(f, [F(a), F(b)], [0, d], {...clamp, easing: ease}), 0);
	const bob = Math.sin((f / VAR_FPS) * Math.PI * 3) * 16;
	const beat = 1 + 0.022 * Math.sin((f / VAR_FPS) * Math.PI * 3);
	const p: React.CSSProperties = {...ink, fontWeight: 500, fontSize: 46, lineHeight: 1.42, marginTop: 44};
	return (
		<AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 60, right: 60, top: 230 - y}}>
				<div style={{...ink, fontWeight: 700, fontSize: 34, color: '#4f6b2c', letterSpacing: 2}}>SAÚDE DO HOMEM</div>
				<div style={{...ink, fontWeight: 900, fontSize: 88, lineHeight: 1.05, marginTop: 24}}>O Efeito Gaveta: por que parece que ele diminuiu</div>
				<div style={{...ink, fontWeight: 500, fontSize: 46, lineHeight: 1.35, marginTop: 30, color: '#555'}}>Ele não diminuiu. A barriga foi cobrindo a base.</div>
				<div style={{marginTop: 46}}><Gaveta /></div>
				<div style={p}>Pensa numa gaveta que ficou meio fechada. O que está dentro continua do mesmo tamanho. Só aparece menos.</div>
				<div style={p}>Com os anos a barriga avança, e a base vai ficando coberta.</div>
				<div style={{...ink, fontWeight: 900, fontSize: 60, lineHeight: 1.12, marginTop: 70}}>O que entra na rotina</div>
				<div style={p}>Uma cera de mel com arginina e dois minutinhos de massagem antes.</div>
				<div style={{marginTop: 620, background: '#2f9e1b', color: '#fff', borderRadius: 26, padding: '48px 0', textAlign: 'center', fontFamily: 'CeraMont', fontWeight: 900, fontSize: 52, transform: `scale(${beat})`}}>QUERO A MINHA VICRON CERA</div>
				<Img src={staticFile('cera/tube/tube.png')} style={{display: 'block', margin: '90px auto 0', height: 440, filter: 'drop-shadow(0 20px 22px rgba(0,0,0,0.3))'}} />
				<div style={{height: 900}} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: '#fff', borderBottom: '2px solid #e6e6e6', display: 'flex', alignItems: 'flex-end', padding: '0 60px 34px'}}>
				<div style={{...ink, fontWeight: 900, fontSize: 40}}>Matéria</div>
			</div>
			{offer !== undefined && f >= F(offer) ? (
				<Sequence from={F(offer)}>
					<Label top={300} lines={[{t: 'PREÇO DE LANÇAMENTO', size: 70, ...Y}, {t: 'SÓ POR ESTA PÁGINA', size: 66, ...K, delay: at('s12', 'só') - at('s12', 'preço')}]} />
					<svg width={130} height={150} viewBox="0 0 150 170" style={{position: 'absolute', left: 475, top: 540 + bob}}>
						<path d="M75 8 V130 M18 82 L75 146 L132 82" fill="none" stroke="#e02a1f" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</Sequence>
			) : null}
		</AbsoluteFill>
	);
};

// ---------- cut list ----------
const pop = (t: number) => ({src: 'pacote/sfx/clack.mp3', at: t, v: 0.28});
const risco = (t: number) => ({src: `${D}/sfx/risco.mp3`, at: t, v: 0.5});
const swish = (t: number) => ({src: 'cera/sfx/swish.mp3', at: t, v: 0.12});
const clip = (c: Clip) => () => <Take {...c} />;
const tight = {zoom: 1.24, origin: '100% 45%'}; // keeps the left edge of the pen inserts out of frame

const HOOK: Record<Hook, Part> = {
	H230: {seg: 'h230', lead: 0.03, cam: [[0, 1], [at('h230', 'tentando') - 0.06, 1.14]]},
	H231: {seg: 'h231', lead: 0.03, cam: [[0, 1], [at('h231', 'somei') - 0.06, 1.14]]},
	H232: {seg: 'h232', lead: 0.03, tail: 0.45, cam: [[0, 1]], sfx: [{src: `${D}/sfx/page.mp3`, at: 2.35, v: 0.35}]},
};
const BODY: Part[] = [
	{seg: 's1', cam: [[0, 1.08]], over: [{at: at('s1', 'gastei') - 0.05, to: at('s1', 'sem') - 0.05, el: clip({src: 'desce', from: 0.5, rate: 1.1})}]},
	{
		seg: 's2',
		cam: [[0, 1.02]],
		over: [
			{at: at('s2', 'puxar,') - 0.1, to: at('s2', 'parar'), el: clip({src: 'r1', from: 0.42, rate: 0.75, ...tight})},
			{at: at('s2', 'puxar,') + 0.1, to: at('s2', 'parar'), el: () => high('APARELHO.')},
			{at: at('s2', 'parar'), to: 99, el: () => low('APARELHO.')},
		],
		sfx: [risco(at('s2', 'puxar,') + 0.2)],
	},
	{
		seg: 's3',
		cam: [[0, 1.12]],
		over: [
			{at: at('s3', 'internet,') - 0.05, to: at('s3', 'fez'), el: clip({src: 'r2', from: 1.84, rate: 0.72})},
			{at: at('s3', 'internet,') + 0.15, to: at('s3', 'fez'), el: () => high('POMADA.')},
			{at: at('s3', 'fez'), to: 99, el: () => low('POMADA.')},
		],
		sfx: [risco(at('s3', 'internet,') + 0.2)],
	},
	{
		seg: 's4',
		cam: [[0, 1.02]],
		over: [
			{at: at('s4', 'prometia') - 0.05, to: 99, el: clip({src: 'r3', from: 0.36, rate: 0.62, ...tight})},
			{at: at('s4', 'prometia') + 0.15, to: 99, el: () => high('CURSO.')},
		],
		sfx: [risco(at('s4', 'prometia') + 0.2)],
	},
	{
		seg: 's5',
		cam: [[0, 1], [at('s5', 'calados') - 0.06, 1.14]],
		over: [
			{at: at('s5', 'jantar'), to: at('s5', 'com'), el: clip({src: 'r4', from: 0.35, rate: 1.7})},
			{at: at('s5', 'jantar') + 0.15, to: at('s5', 'com'), el: () => high('O JANTAR.')},
			{at: at('s5', 'com'), to: at('s5', 'calados') + 0.3, el: () => low('O JANTAR.')},
		],
		sfx: [risco(at('s5', 'jantar') + 0.15), risco(at('s5', 'caro'))],
	},
	{
		seg: 's6',
		tail: 0.55,
		cam: [[0, 1.04]],
		over: [{at: 0, to: at('s6', 'uma') + 0.1, el: clip({src: 'calc', from: 0.55, rate: 2.6})}],
		sfx: [pop(0.16), pop(at('s6', 'dava') + 0.12)],
	},
	{seg: 's7', cam: [[0, 1], [at('s7', 'porque') - 0.06, 1.12], [at('s7', 'a') - 0.06, 1.24]]},
	{
		seg: 's8',
		page: at('s8', 'Efeito') - 0.05,
		cam: [[0, 1]],
		over: [
			{at: at('s8', 'Efeito') - 0.05, to: 99, el: () => <Materia scroll={[[0.75, 1.7, 620]]} />},
			{at: at('s8', 'Efeito') + 0.12, to: 99, el: () => chest([{t: 'EFEITO GAVETA', size: 92, ...Y}], 1230)},
		],
		sfx: [swish(at('s8', 'Efeito') - 0.12), pop(at('s8', 'Efeito') + 0.12)],
	},
	{seg: 's9', cam: [[0, 1.06]], over: [{at: at('s9', 'tubo') - 0.2, to: 99, el: clip({src: 'poe', from: 1.5, rate: 1.1})}], sfx: [pop(at('s9', 'tubo') - 0.1)]},
	{seg: 's10', cam: [[0, 1.02], [at('s10', 'já') - 0.06, 1.12]], over: [{at: 0, to: at('s10', 'já') - 0.06, el: clip({src: 'dedo', from: 0.1})}]},
	{seg: 's11', tail: 0.2, cam: [[0, 1], [at('s11', 'tá') - 0.06, 1.1]]},
	{
		seg: 's12',
		page: at('s12', 'lê') - 0.1,
		tail: 0.9,
		cam: [[0, 1.02]],
		over: [{at: at('s12', 'lê') - 0.1, to: 99, el: () => <Materia scroll={[[0.15, 1.1, 950], [1.35, 2.35, 970]]} offer={at('s12', 'preço') - at('s12', 'lê') + 0.1} />}],
		sfx: [swish(at('s12', 'lê') - 0.18), pop(at('s12', 'preço')), pop(at('s12', 'só'))],
	},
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
export const varandaDuration = (hook: Hook) => {
	const l = layout(hook);
	return F(l[l.length - 1].start + l[l.length - 1].len);
};

const Take: React.FC<Clip> = ({src, from, rate = 1, zoom = 1, origin = '50% 50%'}) => (
	<AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: origin}}>
		<OffthreadVideo src={staticFile(`${D}/i/${src}.mp4`)} muted startFrom={F(from)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
	</AbsoluteFill>
);

const PartView: React.FC<{p: Part; lead: number; len: number}> = ({p, lead, len}) => {
	const f = useCurrentFrame();
	const s = SEG[p.seg];
	const from = Math.max(0, s.at - lead);
	const scale = [...p.cam].reverse().find(([a]) => f >= F(a ? a + lead : 0))?.[1] ?? 1;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: '46% 28%'}}>
				<Take src={s.track} from={from} />
			</AbsoluteFill>
			{(p.over ?? []).map((o, k) => {
				const a = o.at ? o.at + lead : 0;
				const b = Math.min(len, o.to + lead);
				return (
					<Sequence key={k} from={F(a)} durationInFrames={Math.max(1, F(b) - F(a))}>
						{o.el(b - a)}
					</Sequence>
				);
			})}
			<Captions words={s.words} lead={lead} end={lead + s.len + 0.1} page={p.page} />
			<Audio src={staticFile(`${D}/t_${s.track}.mp3`)} startFrom={F(from)} volume={(x) => interpolate(x, [0, 1, F(len) - 2, F(len)], [0, 1, 1, 0], clamp)} />
			{(p.sfx ?? []).map((x, k) => (
				<Sequence key={`s${k}`} from={Math.max(0, F(x.at + lead))} durationInFrames={F(1.2)}>
					<Audio src={staticFile(x.src)} volume={x.v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};

export const Varanda: React.FC<{hook: Hook}> = ({hook}) => {
	const parts = layout(hook);
	const total = varandaDuration(hook);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{parts.map(({p, lead, start, len}, k) => (
				<Sequence key={k} from={F(start)} durationInFrames={F(start + len) - F(start)}>
					<PartView p={p} lead={lead} len={len} />
				</Sequence>
			))}
			<Sequence durationInFrames={F(parts[1].start)}>
				<HookLabel top={hook === 'H231' ? 1195 : 905} />
			</Sequence>
			<Audio src={staticFile(`${D}/sfx/varanda.mp3`)} volume={(f) => interpolate(f, [0, 4, total - 12, total], [0, 0.14, 0.14, 0], clamp)} />
			<Audio loop src={staticFile('cera/sfx/beat.mp3')} volume={(f) => interpolate(f, [0, 8, total - 14, total], [0, 0.05, 0.05, 0], clamp)} />
		</AbsoluteFill>
	);
};

export const VarandaH230: React.FC = () => <Varanda hook="H230" />;
export const VarandaH231: React.FC = () => <Varanda hook="H231" />;
export const VarandaH232: React.FC = () => <Varanda hook="H232" />;
