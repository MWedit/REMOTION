import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {WORDS, type W} from './words';

// Microlead 01: goes in front of the VSL (3:4 like the VSL), ends on a dry cut, no black
export const MCLD_FPS = 30;
export const MCLD01_FRAMES = Math.round(81.8 * MCLD_FPS);
const F = (s: number) => Math.round(s * MCLD_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const D = 'mcld';

const fh = delayRender('mcld-font');
new FontFace('MclMont', `url(${staticFile('fonts/montserrat-var.ttf')})`, {weight: '100 900'}).load().then((ff) => {
	document.fonts.add(ff);
	continueRender(fh);
});

// ---------- picture ----------
type Enter = 'cut' | 'dissolve' | 'push';
type Shot = {
	at: number; // start in the video, seconds
	src: string;
	from: number; // start in the clip
	rate?: number;
	zoom?: [number, number]; // scale at the start and at the end of the shot
	origin?: string;
	y?: number; // how much of the 9:16 source is cut at the top
	enter?: Enter;
	film?: boolean; // Okinawa and animation get the cinema grade
};
// talking takes: clip time = video time - off
const say = (track: string, off: number, at: number, zoom: [number, number] = [1, 1], origin = '50% 24%'): Shot => ({at, src: `t_${track}`, from: at - off, zoom, origin});
const g = (at: number, z?: [number, number]) => say('g', -0.25, at, z);
const p1 = (at: number, z?: [number, number]) => say('p1', 7.75, at, z);
const p2 = (at: number, z?: [number, number]) => say('p2', 21.15, at, z);
const p3 = (at: number, z?: [number, number]) => say('p3', 30.33, at, z);
const t = (at: number, z?: [number, number]) => say('t', 42.8, at, z);
const v = (at: number, z?: [number, number]) => say('v', 58.73, at, z);
const e = (at: number, z?: [number, number]) => say('e', 72.63, at, z);

const SHOTS: Shot[] = [
	// gancho
	g(0, [1, 1.03]),
	g(3.06, [1.2, 1.23]),
	g(6.3, [1, 1]),
	// pergunta 1
	p1(7.88, [1, 1.03]),
	{at: 10.16, src: 'escada', from: 0.2, zoom: [1.02, 1.1], origin: '55% 40%', y: 0, enter: 'push', film: true},
	{at: 12.3, src: 'horta', from: 0.3, zoom: [1.02, 1.05], origin: '45% 60%', y: 100, enter: 'dissolve', film: true},
	{at: 14.5, src: 'cesto', from: 0.6, zoom: [1, 1.05], origin: '50% 40%', y: 220, enter: 'dissolve', film: true},
	{at: 15.86, src: 'horta', from: 2.5, zoom: [1.3, 1.36], origin: '45% 62%', y: 400, enter: 'dissolve', film: true},
	p1(17.62, [1.04, 1.06]),
	p1(19.8, [1.2, 1.24]),
	// pergunta 2
	p2(21.2, [1, 1.03]),
	{at: 23.7, src: 'sofa', from: 0.2, zoom: [1, 1.08], origin: '45% 35%', y: 60, enter: 'push'},
	p2(26.86, [1.08, 1.1]),
	{at: 29.24, src: 'sofa', from: 3.2, zoom: [1.4, 1.48], origin: '22% 60%', y: 430},
	// pergunta 3
	p3(30.4, [1, 1.03]),
	p3(34.9, [1.14, 1.18]),
	{at: 36.98, src: 'mesa', from: 0.05, rate: 0.98, zoom: [1, 1.05], origin: '60% 50%', y: 470, enter: 'dissolve'},
	p3(41.84, [1.24, 1.24]),
	// teste da mão
	t(42.86, [1.04, 1.05]),
	{at: 44.22, src: 'mao3', from: 0.1, rate: 0.62, zoom: [1, 1.04], origin: '50% 45%', y: 120, enter: 'dissolve'},
	t(48.66, [1.08, 1.12]),
	{at: 51.56, src: 'maor', from: 0.1, rate: 0.35, zoom: [1.12, 1.18], origin: '50% 45%', y: 120, enter: 'dissolve'},
	t(53.42 + 1.98, [1.12, 1.13]),
	t(56.46, [1.24, 1.3]),
	// virada
	v(58.8, [1, 1.05]),
	v(62.88, [1.12, 1.16]),
	{at: 65.3, src: 'junta', from: 0.05, rate: 0.93, zoom: [1, 1.2], origin: '50% 53%', y: 300, enter: 'push', film: true},
	// emenda
	e(73.76, [1, 1.08]),
	{at: 77.46, src: 'amanhecer', from: 0.1, zoom: [1.02, 1.1], origin: '55% 45%', y: 300, enter: 'dissolve', film: true},
];
const ENTER: Record<Enter, number> = {cut: 0, dissolve: 7, push: 10};

const ShotView: React.FC<{s: Shot; len: number}> = ({s, len}) => {
	const f = useCurrentFrame();
	const n = ENTER[s.enter ?? 'cut'];
	const p = n ? interpolate(f, [0, n], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}) : 1;
	const [a, b] = s.zoom ?? [1, 1];
	const z = interpolate(f, [0, len], [a, b], clamp) * (s.enter === 'push' ? 1 + 0.16 * (1 - p) : 1);
	const blur = s.enter === 'push' ? 10 * (1 - p) : 0;
	const filter = [s.film ? 'contrast(1.07) saturate(1.06)' : '', blur ? `blur(${blur}px)` : ''].join(' ').trim() || undefined;
	return (
		<AbsoluteFill style={{opacity: p, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: s.origin ?? '50% 40%', filter}}>
				<OffthreadVideo src={staticFile(`${D}/i/${s.src}.mp4`)} muted startFrom={F(s.from)} playbackRate={s.rate ?? 1} style={{position: 'absolute', top: -(s.y ?? 160), width: 1080, height: 1920}} />
			</AbsoluteFill>
			{s.film ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(0,0,0,0.38) 100%)'}} /> : null}
		</AbsoluteFill>
	);
};

// ---------- lettering ----------
type Line = {t: string; at: number; size: number; hot?: boolean};
const CARDS: {to: number; top: number; lines: Line[]}[] = [
	{to: 6.2, top: 850, lines: [{t: '“É DA IDADE”?', at: 2.1, size: 92}, {t: 'TE ENGANARAM.', at: 3.12, size: 104, hot: true}]},
	{to: 14.44, top: 60, lines: [{t: '1. OKINAWA, JAPÃO:', at: 10.74, size: 84}, {t: '80, 90 ANOS E', at: 11.82, size: 88, hot: true}, {t: 'AGACHANDO', at: 12.45, size: 104, hot: true}]},
	{to: 26.8, top: 760, lines: [{t: '2. DÓI', at: 23.94, size: 112}, {t: 'ATÉ PARADO', at: 24.4, size: 112, hot: true}]},
	{to: 42.82, top: 905, lines: [{t: '3. ALIVIA...', at: 40.94, size: 104}, {t: 'E A DOR VOLTA', at: 41.88, size: 108, hot: true}]},
	{to: 48.6, top: 940, lines: [{t: 'FECHA A MÃO AGORA.', at: 44.3, size: 78}, {t: 'DEVAGAR.', at: 45.25, size: 96, hot: true}]},
	{to: 67.9, top: 900, lines: [{t: 'NÃO É A IDADE.', at: 63.5, size: 100}, {t: 'É UM AVISO.', at: 65.36, size: 108, hot: true}]},
];
const Card: React.FC<{lines: Line[]; top: number; to: number; start: number}> = ({lines, top, to, start}) => {
	const f = useCurrentFrame() + F(start);
	const out = interpolate(f, [F(to) - 5, F(to)], [1, 0], clamp);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: out}}>
			{lines.map((l) => {
				const p = spring({frame: f - F(l.at), fps: MCLD_FPS, config: {damping: 200}, durationInFrames: 9});
				return (
					<div key={l.t} style={{fontFamily: 'MclMont', fontWeight: 900, fontSize: l.size, lineHeight: 1, whiteSpace: 'nowrap', padding: '15px 30px 17px', marginTop: 6, borderRadius: 10, background: l.hot ? '#ffd400' : '#111', color: l.hot ? '#111' : '#fff', boxShadow: '0 8px 22px rgba(0,0,0,0.35)', opacity: p, transform: `translateY(${(1 - p) * 26}px)`}}>
						{l.t}
					</div>
				);
			})}
		</div>
	);
};

// captions in the VSL's own style: white Montserrat bold with a soft shadow
const phrases = (words: W[]) => {
	const out: W[][] = [[]];
	words.forEach((w, k) => {
		const cur = out[out.length - 1];
		cur.push(w);
		const next = words[k + 1];
		if (!next) return;
		const len = cur.map((x) => x[0]).join(' ').length;
		const rest = words.slice(k + 1).findIndex((x) => /[,.:?]$/.test(x[0])) + 1;
		if (/[.:?]$/.test(w[0]) || (/,$/.test(w[0]) && len > 9) || (len + next[0].length > 26 && rest !== 1) || len > 32) out.push([]);
	});
	out.forEach((p, k) => {
		while (out[k + 1] && p.length > 1 && /^\p{L}{1,3}$/u.test(p[p.length - 1][0])) out[k + 1].unshift(p.pop() as W);
	});
	return out;
};
const PHRASES = phrases(WORDS);
const Captions: React.FC = () => {
	const f = useCurrentFrame();
	const k = PHRASES.findIndex((p, i) => {
		const end = Math.min(p[p.length - 1][2] + 0.45, PHRASES[i + 1]?.[0][1] ?? 99);
		return f >= F(p[0][1]) && f < F(end);
	});
	if (k < 0) return null;
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: 1215, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', textWrap: 'balance', fontFamily: 'MclMont', fontWeight: 800, fontSize: 66, lineHeight: 1.14, color: '#fff', textShadow: '0 0 8px rgba(0,0,0,0.95), 0 3px 10px rgba(0,0,0,0.9), 0 0 26px rgba(0,0,0,0.65)'} as React.CSSProperties}>
			<div>{PHRASES[k].map((w) => w[0]).join(' ')}</div>
		</div>
	);
};

// ---------- sound ----------
type Bed = {src: string; at: number; to: number; v: number; in?: number; out?: number; from?: number; loop?: boolean};
const BEDS: Bed[] = [
	// yard under him, sea and steps in Okinawa, TV in the living room
	{src: 'sfx/passaros.mp3', at: 0, to: 10.3, v: 0.24, out: 0.5},
	{src: 'sfx/passaros.mp3', at: 17.5, to: 23.9, v: 0.13, from: 2, in: 0.3},
	{src: 'sfx/passaros.mp3', at: 26.7, to: 37.4, v: 0.11, from: 1, in: 0.3, out: 0.6},
	{src: 'sfx/passaros.mp3', at: 48.6, to: 59.5, v: 0.1, from: 1, in: 0.6, out: 0.8},
	{src: 'sfx/escada.mp3', at: 10.1, to: 13.5, v: 0.5, from: 0.2, in: 0.15},
	{src: 'sfx/horta.mp3', at: 13.2, to: 17.7, v: 0.22, in: 0.2},
	{src: 'sfx/cesto.mp3', at: 14.4, to: 16, v: 0.4, in: 0.1, out: 0.2},
	{src: 'sfx/sofa.mp3', at: 23.6, to: 26.95, v: 0.42, in: 0.15},
	{src: 'sfx/sofa.mp3', at: 29.2, to: 30.45, v: 0.42, from: 3.2, in: 0.05},
	// music: guitar on the questions, silence on the hand test, firmer on the turn, gone before the cut
	{src: 'calmo.mp3', at: 8, to: 30.6, v: 0.17, in: 1.2, out: 0.02},
	{src: 'calmo.mp3', at: 30.6, to: 41.95, v: 0.14, from: 22.6, in: 0.02, out: 0.12},
	{src: 'firme.mp3', at: 59, to: 81.4, v: 0.2, in: 0.5, out: 2.4},
	// inside the joint
	{src: 'sfx/drone.mp3', at: 56.4, to: 65, v: 0.12, in: 1, out: 1},
	{src: 'sfx/drone.mp3', at: 65.2, to: 73.85, v: 0.2, in: 0.4, out: 0.8},
	{src: 'sfx/resp.mp3', at: 46.6, to: 48.75, v: 1, in: 0.05, out: 0.1},
	{src: 'sfx/amanhecer.mp3', at: 77.35, to: 81.8, v: 0.5, in: 0.3, out: 0.25},
];
// the editor's own effects (public/sfx_heitor): `hit` is where the peak lands, `pk`/`lvl` are the file's peak time and level, `db` the level wanted
type Hit = {src: string; hit: number; pk: number; lvl: number; db: number; len?: number};
const HITS: Hit[] = [
	{src: 'impact_bass', hit: 3.14, pk: 0.08, lvl: -6, db: -21, len: 1.2},
	{src: 'swoosh_extra_short', hit: 6.75, pk: 0.36, lvl: -24, db: -31},
	{src: 'long_whoosh', hit: 10.26, pk: 1.12, lvl: -9, db: -24, len: 3},
	{src: 'film_burn_01', hit: 12.4, pk: 0.26, lvl: -24, db: -31},
	{src: 'film_burn_02', hit: 14.6, pk: 0.18, lvl: -17, db: -32},
	{src: 'long_sub_2', hit: 20.66, pk: 0.9, lvl: -10, db: -21},
	{src: 'swoosh_extra_short', hit: 21.22, pk: 0.36, lvl: -24, db: -31},
	{src: 'whoosh_two', hit: 23.78, pk: 0.52, lvl: -21, db: -28},
	{src: 'swoosh_extra_short', hit: 30.42, pk: 0.36, lvl: -24, db: -31},
	{src: 'film_burn_02', hit: 37.08, pk: 0.18, lvl: -17, db: -32},
	{src: 'impact', hit: 41.92, pk: 0.3, lvl: -3, db: -12, len: 1.1},
	{src: 'whoosh_two', hit: 58.82, pk: 0.52, lvl: -21, db: -29},
	{src: 'riser_1', hit: 65.32, pk: 4.22, lvl: -12, db: -27},
	{src: 'sub_zero', hit: 65.42, pk: 0.72, lvl: -7, db: -20, len: 3},
	{src: 'film_burn_01', hit: 77.56, pk: 0.26, lvl: -24, db: -28},
];

export const Mcld01: React.FC = () => (
	<AbsoluteFill style={{background: '#111'}}>
		{SHOTS.map((s, k) => {
			const next = SHOTS[k + 1];
			const a = F(s.at);
			const b = next ? F(next.at) + ENTER[next.enter ?? 'cut'] : MCLD01_FRAMES;
			return (
				<Sequence key={k} from={a} durationInFrames={b - a}>
					<ShotView s={s} len={b - a} />
				</Sequence>
			);
		})}
		<AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 74%, rgba(0,0,0,0.42) 100%)'}} />
		{CARDS.map((c) => (
			<Sequence key={c.to} from={F(c.lines[0].at)} durationInFrames={F(c.to) - F(c.lines[0].at)}>
				<Card {...c} start={c.lines[0].at} />
			</Sequence>
		))}
		<Captions />
		<Audio src={staticFile(`${D}/voz.mp3`)} />
		{BEDS.map((b, k) => {
			const n = F(b.to) - F(b.at);
			return (
				<Sequence key={`b${k}`} from={F(b.at)} durationInFrames={n}>
					<Audio src={staticFile(`${D}/${b.src}`)} startFrom={F(b.from ?? 0)} volume={(f) => b.v * interpolate(f, [0, F(b.in ?? 0) + 1], [0, 1], clamp) * interpolate(f, [n - F(b.out ?? 0.15) - 1, n], [1, 0], clamp)} />
				</Sequence>
			);
		})}
		{HITS.map((h, k) => {
			const n = F(h.len ?? h.pk + 1.2);
			return (
				<Sequence key={`h${k}`} from={F(h.hit - h.pk)} durationInFrames={n}>
					<Audio src={staticFile(`sfx_heitor/${h.src}.mp3`)} volume={(f) => 10 ** ((h.db - h.lvl) / 20) * interpolate(f, [n - 8, n], [1, 0], clamp)} />
				</Sequence>
			);
		})}
		{/* heartbeat: twice on "dói parado", then growing while the dots gather */}
		<Sequence from={F(29.36)} durationInFrames={F(1.05)}>
			<Audio src={staticFile('sfx_heitor/heartbeat.mp3')} volume={0.22} />
		</Sequence>
		<Sequence from={F(66)} durationInFrames={F(7.8)}>
			<Audio src={staticFile('sfx_heitor/heartbeat.mp3')} volume={(f) => interpolate(f, [0, F(6.4), F(7.5), F(7.8)], [0.1, 0.3, 0.3, 0], clamp)} />
		</Sequence>
		{/* things sliding on the table */}
		{[39.6, 40.9].map((at) => (
			<Sequence key={at} from={F(at)} durationInFrames={F(1.7)}>
				<Audio src={staticFile(`${D}/sfx/objetos.mp3`)} volume={0.12} />
			</Sequence>
		))}
	</AbsoluteFill>
);
