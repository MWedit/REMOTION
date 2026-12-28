import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {Words} from '../cera/Cera';
import {SEG} from './words';

export const OFI_FPS = 30;
const F = (s: number) => Math.round(s * OFI_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const D = 'oficina';

type Hook = 'H185' | 'H186' | 'H187';
type Overlay = {at: number; to: number; el: (len: number) => React.ReactNode}; // seconds inside the part
type Part = {
	seg?: string;
	len?: number; // silent parts only
	lead?: number; // room before the voice
	tail?: number; // room after the voice
	cam: [number, number][]; // [from second, scale] dry punch-ins
	clip?: {src: string; from: number; rate: number}; // replaces the talking take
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
				const p = still ? 1 : spring({frame: f - F(l.delay ?? 0), fps: OFI_FPS, config: {damping: 14}, durationInFrames: 12});
				return (
					<div key={k} style={{...box, fontSize: l.size, background: l.bg, color: l.fg, padding: '16px 32px', marginTop: k ? -4 : 0, opacity: Math.min(1, p * 2), transform: `scale(${0.7 + 0.3 * p})`}}>{l.t}</div>
				);
			})}
		</div>
	);
};
const Y = {bg: '#ffd21f', fg: '#111'};
const K = {bg: '#111', fg: '#fff'};
const HookLabel = () => <Label still top={150} lines={[{t: 'AUMENTA PRA SEMPRE?', size: 66, ...Y}]} />;

// ---------- page inserts (stand-ins until the recordings of the real page arrive) ----------
const ink: React.CSSProperties = {fontFamily: 'CeraMont', color: '#1d2a14'};
const Bar = () => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 190, background: '#fff', boxShadow: '0 4px 18px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'flex-end', padding: '0 60px 30px', gap: 28}}>
		<Img src={staticFile('cera/tube/tube.png')} style={{height: 100}} />
		<div style={{...ink, fontWeight: 900, fontSize: 46, paddingBottom: 22}}>Vicron Cera</div>
	</div>
);
const ease = (x: number) => x * x * (3 - 2 * x);

const FAQ = ['Como eu uso?', 'Escorre ou seca rápido?', 'A embalagem é discreta?', 'Quanto vem no tubo?'];
const Faq: React.FC = () => {
	const f = useCurrentFrame();
	const y = interpolate(f, [4, 34], [0, -1150], {...clamp, easing: ease});
	const open = interpolate(f, [42, 50], [0, 1], clamp);
	const mark = interpolate(f, [56, 72], [0, 100], clamp);
	const row = (t: string) => (
		<div key={t} style={{...ink, background: '#fff', borderRadius: 26, padding: '44px 46px', marginTop: 28, fontWeight: 700, fontSize: 48, display: 'flex', justifyContent: 'space-between'}}>
			<span>{t}</span>
			<span style={{opacity: 0.5}}>+</span>
		</div>
	);
	return (
		<AbsoluteFill style={{background: '#f3f1e6', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 60, right: 60, top: 240 + y}}>
				<div style={{height: 900, borderRadius: 36, background: 'linear-gradient(180deg,#dfe8c8,#fbfaf3)', position: 'relative'}}>
					<Img src={staticFile('cera/tube/tube.png')} style={{position: 'absolute', left: 320, top: 70, height: 760, filter: 'drop-shadow(0 24px 26px rgba(0,0,0,0.3))'}} />
				</div>
				<div style={{...ink, fontWeight: 900, fontSize: 78, marginTop: 90, lineHeight: 1.05}}>Perguntas frequentes</div>
				{FAQ.slice(0, 2).map(row)}
				<div style={{...ink, background: '#fff', borderRadius: 26, padding: '44px 46px', marginTop: 28, border: `6px solid rgba(79,107,44,${open})`}}>
					<div style={{fontWeight: 900, fontSize: 56, display: 'flex', justifyContent: 'space-between'}}>
						<span>Aumenta pra sempre?</span>
						<span style={{opacity: 0.5}}>{open > 0.5 ? '–' : '+'}</span>
					</div>
					<div style={{height: open * 330, overflow: 'hidden'}}>
						<div style={{fontWeight: 600, fontSize: 48, lineHeight: 1.3, paddingTop: 30}}>
							<span style={{fontWeight: 900, padding: '2px 10px', background: `linear-gradient(90deg,#ffe04a ${mark}%,transparent ${mark}%)`}}>Não.</span> A cera trabalha o volume e a presença na hora, com massagem e estímulo no local.
						</div>
					</div>
				</div>
				{FAQ.slice(2).map(row)}
				<div style={{height: 900}} />
			</div>
			<Bar />
		</AbsoluteFill>
	);
};

const Quiz: React.FC = () => {
	const f = useCurrentFrame();
	const slide = interpolate(f, [28, 38], [0, -1080], {...clamp, easing: ease});
	const pick = f >= 16;
	const bob = Math.sin((f / OFI_FPS) * Math.PI * 3) * 18;
	const btn = 1 + 0.025 * Math.sin((f / OFI_FPS) * Math.PI * 3);
	return (
		<AbsoluteFill style={{background: '#f3f1e6', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: slide, top: 0, width: 2160, height: 1920}}>
				<div style={{position: 'absolute', left: 60, width: 960, top: 300}}>
					<div style={{height: 22, borderRadius: 11, background: '#dcd9c6'}}>
						<div style={{width: '70%', height: 22, borderRadius: 11, background: '#4f6b2c'}} />
					</div>
					<div style={{...ink, fontWeight: 900, fontSize: 76, lineHeight: 1.08, marginTop: 70}}>Qual a sua idade?</div>
					{['30 a 39 anos', '40 a 49 anos', '50 a 59 anos', '60 ou mais'].map((t, k) => (
						<div key={t} style={{...ink, marginTop: 30, padding: '46px 48px', borderRadius: 26, fontWeight: 700, fontSize: 52, background: pick && k === 1 ? '#4f6b2c' : '#fff', color: pick && k === 1 ? '#fff' : '#1d2a14'}}>{t}</div>
					))}
				</div>
				<div style={{position: 'absolute', left: 1080, width: 1080, top: 210}}>
					<Img src={staticFile('cera/tube/tube.png')} style={{display: 'block', margin: '0 auto', height: 560, filter: 'drop-shadow(0 20px 22px rgba(0,0,0,0.3))'}} />
				</div>
			</div>
			<Bar />
			{f >= 38 ? (
				<Sequence from={38}>
					<Label
						top={800}
						lines={[
							{t: 'AMOSTRA GRÁTIS', size: 90, ...Y},
							{t: 'VOCÊ PAGA SÓ O FRETE', size: 66, ...K, delay: 0.2},
						]}
					/>
					<svg width={150} height={190} viewBox="0 0 150 190" style={{position: 'absolute', left: 465, top: 1075 + bob}}>
						<path d="M75 8 V150 M18 98 L75 162 L132 98" fill="none" stroke="#e02a1f" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</Sequence>
			) : null}
			<div style={{position: 'absolute', left: 80 + slide + 1080, width: 920, top: 1500, background: '#35c21a', color: '#fff', borderRadius: 28, padding: '50px 0', textAlign: 'center', fontFamily: 'CeraMont', fontWeight: 900, fontSize: 56, transform: `scale(${btn})`, boxShadow: '0 14px 30px rgba(53,194,26,0.4)'}}>PEDIR MINHA AMOSTRA</div>
		</AbsoluteFill>
	);
};

// ---------- cut list ----------
const HOOK: Record<Hook, Part[]> = {
	H185: [{seg: 'h185', lead: 0.03, cam: [[0, 1], [at('h185', 'Essa'), 1.14]]}],
	H186: [{seg: 'h186', lead: 0.03, cam: [[0, 1.02]]}],
	H187: [
		{seg: 'h187a', lead: 0.03, tail: 0.1, cam: [[0, 1.02]], clip: {src: 'capo', from: 2.6, rate: 1.06}, sfx: [{src: `${D}/sfx/capo.mp3`, at: 0.78, v: 0.75}]},
		{seg: 'h187b', cam: [[0, 1.04]]},
	],
};
const label = 1000;
const chest = (lines: React.ComponentProps<typeof Label>['lines'], top = label) => <Label top={top} lines={lines} />;
const pop = (t: number) => ({src: 'pacote/sfx/clack.mp3', at: t, v: 0.3});
const BODY: Part[] = [
	{seg: 's1', cam: [[0, 1.1], [at('s1', 'em') - 0.05, 1.22]]},
	{seg: 's2', cam: [[0, 1], [at('s2', 'quem') - 0.08, 1.12]]},
	{
		seg: 's3',
		cam: [[0, 1]],
		over: [
			{at: 0.1, to: at('s3', 'Tá') - 0.05, el: () => chest([{t: 'AUMENTA PRA SEMPRE?', size: 66, ...Y}, {t: 'NÃO.', size: 118, bg: '#d9261c', fg: '#fff', delay: at('s3', 'não') - 0.1}], 960)},
			{at: at('s3', 'Tá') - 0.05, to: 99, el: () => <Faq />},
		],
		sfx: [pop(at('s3', 'não')), {src: 'cera/sfx/swish.mp3', at: at('s3', 'Tá') - 0.12, v: 0.14}, pop(at('s3', 'Tá') + 1.35)],
	},
	{
		seg: 's4',
		cam: [[0, 1.08], [at('s4', 'com') - 0.05, 1.2], [at('s4', 'Porque') - 0.08, 1.02], [at('s4', 'o', 2) - 0.05, 1.16]],
		over: [
			{at: at('s4', 'volume'), to: at('s4', 'Porque') - 0.3, el: () => chest([{t: 'VOLUME E PRESENÇA', size: 72, ...Y}, {t: 'NA HORA.', size: 72, ...K, delay: 0.7}])},
			{at: at('s4', 'sangue'), to: 99, el: () => chest([{t: 'O SANGUE QUE CHEGA', size: 70, ...Y}, {t: 'E O QUE FICA.', size: 70, ...K, delay: at('s4', 'e', 1) - at('s4', 'sangue')}])},
		],
		sfx: [pop(at('s4', 'volume')), pop(at('s4', 'sangue')), pop(at('s4', 'e', 1))],
	},
	{
		seg: 's5',
		cam: [[0, 1], [at('s5', 'É') - 0.06, 1.12]],
		over: [
			{at: 0, to: at('s5', 'da') - 0.06, el: () => <Take src="bancada" from={0.35} rate={1.05} />},
			{at: at('s5', 'Não'), to: 99, el: () => chest([{t: 'NÃO ESCORRE', size: 88, ...Y}, {t: 'NÃO SECA NO MEIO', size: 76, ...K, delay: at('s5', 'não') - at('s5', 'Não')}])},
		],
		sfx: [pop(at('s5', 'Não')), pop(at('s5', 'não'))],
	},
	{len: 0.86, cam: [[0, 1]], clip: {src: 'pano', from: 0.62, rate: 1.4}, sfx: [{src: 'cera/sfx/swish.mp3', at: 0.12, v: 0.3}]},
	{seg: 's6', cam: [[0, 1], [at('s6', 'funcionando') - 0.08, 1.13], [at('s6', 'E') - 0.08, 1.24]]},
	{
		seg: 's7',
		tail: 0.9,
		cam: [[0, 1.04], [at('s7', 'Leva') - 0.08, 1.15], [at('s7', 'Toca') - 0.08, 1]],
		over: [{at: at('s7', 'pega') - 0.05, to: 99, el: () => <Quiz />}],
		sfx: [{src: 'cera/sfx/swish.mp3', at: at('s7', 'pega') - 0.12, v: 0.14}, pop(at('s7', 'pega') + 0.5), pop(at('s7', 'pega') + 1.25)],
	},
];

const LEAD = 0.07;
const TAIL = 0.13;
const layout = (hook: Hook) => {
	let t = 0;
	return [...HOOK[hook], ...BODY].map((p) => {
		const lead = p.seg ? p.lead ?? LEAD : 0;
		const len = p.seg ? lead + SEG[p.seg].len + (p.tail ?? TAIL) : p.len ?? 1;
		const start = t;
		t += len;
		return {p, lead, start, len};
	});
};
export const oficinaDuration = (hook: Hook) => {
	const l = layout(hook);
	return F(l[l.length - 1].start + l[l.length - 1].len);
};

const Take: React.FC<{src: string; from: number; rate?: number}> = ({src, from, rate = 1}) => (
	<OffthreadVideo src={staticFile(`${D}/i/${src}.mp4`)} muted startFrom={F(from)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
);

const PartView: React.FC<{p: Part; lead: number; len: number}> = ({p, lead, len}) => {
	const f = useCurrentFrame();
	const s = p.seg ? SEG[p.seg] : undefined;
	const scale = [...p.cam].reverse().find(([a]) => f >= F(a ? a + lead : 0))?.[1] ?? 1;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: '50% 32%'}}>
				{p.clip ? <Take {...p.clip} /> : s ? <Take src={s.track} from={s.at - lead} /> : null}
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
			{s ? <Audio src={staticFile(`${D}/${s.track}.mp3`)} startFrom={F(Math.max(0, s.at - lead))} volume={(x) => interpolate(x, [0, 1, F(len) - 2, F(len)], [0, 1, 1, 0], clamp)} /> : null}
			{(p.sfx ?? []).map((x, k) => (
				<Sequence key={`s${k}`} from={Math.max(0, F(x.at + lead))} durationInFrames={F(1.2)}>
					<Audio src={staticFile(x.src)} volume={x.v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};

export const Oficina: React.FC<{hook: Hook}> = ({hook}) => {
	const parts = layout(hook);
	const total = oficinaDuration(hook);
	const hookEnd = parts[HOOK[hook].length].start;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{parts.map(({p, lead, start, len}, k) => (
				<Sequence key={k} from={F(start)} durationInFrames={F(start + len) - F(start)}>
					<PartView p={p} lead={lead} len={len} />
				</Sequence>
			))}
			<Sequence durationInFrames={F(hookEnd)}>
				<HookLabel />
			</Sequence>
			{parts.map(({p, lead, start}, k) => {
				if (!p.seg) return null;
				// words spoken over a page insert sit lower, clear of its rows and button
				const words = SEG[p.seg].words;
				const low = {s3: 'Tá', s7: 'pega'}[p.seg];
				const cut = low ? words.findIndex((w) => w[0] === low) : words.length;
				const e = SEG[p.seg].len + 0.1;
				return (
					<React.Fragment key={k}>
						<Words words={words.slice(0, cut)} offset={start + lead} until={cut < words.length ? words[cut][1] : e} top={1400} />
						{cut < words.length ? <Words words={words.slice(cut)} offset={start + lead} until={e} top={1690} /> : null}
					</React.Fragment>
				);
			})}
			<Audio src={staticFile(`${D}/sfx/oficina.mp3`)} volume={(f) => interpolate(f, [0, 4, total - 12, total], [0, 0.16, 0.16, 0], clamp)} />
			<Audio loop src={staticFile('cera/sfx/beat.mp3')} volume={(f) => interpolate(f, [0, 8, total - 14, total], [0, 0.07, 0.07, 0], clamp)} />
		</AbsoluteFill>
	);
};

export const OficinaH185: React.FC = () => <Oficina hook="H185" />;
export const OficinaH186: React.FC = () => <Oficina hook="H186" />;
export const OficinaH187: React.FC = () => <Oficina hook="H187" />;
