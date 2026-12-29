import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, interpolateColors, spring, staticFile, useCurrentFrame} from 'remotion';
import type {W} from './words';
import {WORDS2 as WORDS} from './words2';

// Microlead 02 (closed jar in the kitchen): goes in front of the VSL (3:4 like the VSL), ends on a dry cut, no black
const MCLD_FPS = 30;
export const MCLD02_FRAMES = Math.round(94 * MCLD_FPS);
const F = (s: number) => Math.round(s * MCLD_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const D = 'mcld2';

const fh = delayRender('mcld2-fonts');
Promise.all(
	[
		new FontFace('Panela', `url(${staticFile('fonts/fraunces-full.woff2')})`, {weight: '100 900'}),
		new FontFace('Panela', `url(${staticFile('fonts/fraunces-full-italic.woff2')})`, {weight: '100 900', style: 'italic'}),
		new FontFace('Fala', `url(${staticFile('fonts/outfit-var.woff2')})`, {weight: '100 900'}),
	].map((x) => x.load()),
).then((all) => {
	all.forEach((x) => document.fonts.add(x));
	continueRender(fh);
});

// ---------- picture ----------
type Enter = 'cut' | 'soft' | 'dissolve' | 'push' | 'slow';
type Shot = {
	at: number; // start in the video, seconds
	src: string;
	from: number; // start in the clip
	rate?: number;
	zoom?: [number, number]; // scale at the start and at the end of the shot
	origin?: string;
	y?: number; // how much of the 9:16 source is cut at the top
	enter?: Enter;
	film?: boolean; // sea and animation get the cinema grade
};
// time in the narration -> time in the video (opening struggle plus the breathing pauses added between ideas)
const PAUSES: [number, number][] = [[25.2, 0.3], [29.24, 0.3], [30.18, 0.3], [31.38, 0.3], [32.76, 0.2], [38.1, 0.3], [39.85, 0.5], [53.5, 0.5], [55.8, 0.3], [65.3, 0.7], [74.45, 0.3], [79, 0.5]];
const T = (v: number) => v + 2.14 + PAUSES.reduce((n, [at, d]) => n + (v >= at ? d : 0), 0);
// talking takes: clip time = narration time - off
const say = (track: string, off: number, v: number, zoom: [number, number], y: number, origin = '50% 24%', enter: Enter = 'cut'): Shot => ({at: T(v), src: `t_${track}`, from: v - off, zoom, origin, y, enter});
const g = (v: number, z: [number, number], o?: string) => say('g', -1.1, v, z, 40, o);

const LEITE = T(38.1) - 0.3;

const SHOTS: Shot[] = [
	// gancho: one take, she fights the lid and then talks
	{at: 0, src: 'g0', from: 0.6, zoom: [1, 1.02], origin: '50% 60%', y: 40},
	{...g(0.2, [1.02, 1.05], '50% 60%'), enter: 'soft'},
	g(3.55, [1.16, 1.19]),
	g(7.93, [1, 1.02]),
	// a mao
	{at: T(10.5), src: 'dedos', from: 0.1, rate: 0.9, zoom: [1, 1.08], origin: '45% 45%', y: 330, enter: 'dissolve'},
	g(15.95, [1.3, 1.36], '45% 62%'),
	g(17.95, [1.04, 1.07]),
	{at: T(20.6), src: 'xicara', from: 2.25, zoom: [1, 1.04], origin: '55% 75%', y: 480, enter: 'dissolve'},
	{at: T(23.0), src: 'botao', from: 0.2, zoom: [1, 1.05], origin: '52% 45%', y: 160, enter: 'dissolve'},
	// ja tentou
	say('c', 25, 25.25, [1, 1.03], 60),
	{at: T(27.75), src: 'b1', from: 0.8, rate: 1.35, zoom: [1.02, 1.03], origin: '40% 45%', y: 130, enter: 'dissolve'},
	{at: T(29.24) - 0.08, src: 'b2', from: 0.3, rate: 1.45, zoom: [1.03, 1.04], origin: '40% 45%', y: 130, enter: 'soft'},
	{at: T(30.18) - 0.08, src: 'b3', from: 0.45, rate: 1.45, zoom: [1.04, 1.05], origin: '40% 45%', y: 130, enter: 'soft'},
	{at: T(31.38) - 0.08, src: 'b4', from: 0.35, rate: 1.45, zoom: [1.05, 1.06], origin: '40% 45%', y: 130, enter: 'soft'},
	say('c', 29.6, 32.8, [1.04, 1.07], 60),
	say('c', 29.6, 36.45, [1.18, 1.22], 60),
	// leite: one continuous shot (each clip starts on the last frame of the one before)
	{at: LEITE, src: 'l1', from: 0, zoom: [1, 1.05], origin: '45% 48%', y: 200, enter: 'dissolve'},
	{at: LEITE + 3, src: 'l2', from: 0.03, rate: 1.22, zoom: [1.05, 1.13], origin: '45% 48%', y: 200},
	{at: LEITE + 7.9, src: 'l3', from: 0.03, rate: 1.2, zoom: [1.13, 1.2], origin: '45% 48%', y: 200},
	{at: LEITE + 12, src: 'l3', from: 4.95, rate: 0.72, zoom: [1.2, 1.27], origin: '45% 48%', y: 200},
	// na sua mao
	{at: T(53.5) - 0.42, src: 'k', from: 0, zoom: [1, 1.03], origin: '50% 40%', y: 235, enter: 'dissolve'},
	say('d', 55.72, 56.0, [1, 1.03], 40),
	{at: T(58.7), src: 'j', from: 0, rate: 1.12, zoom: [1, 1.14], origin: '50% 50%', y: 300, enter: 'push', film: true},
	say('d', 55.72, 62.85, [1.06, 1.12], 40, '50% 50%'),
	// pote na mesa: she leaves, the jar stays
	{at: T(65.2) + 0.1, src: 'm', from: 0, zoom: [1, 1], y: 280, enter: 'dissolve'},
	{at: T(65.2) + 5, src: 'so', from: 0.03, zoom: [1, 1.1], origin: '50% 55%', y: 280},
	// emenda
	{at: T(79) - 0.25, src: 'oki', from: 0, rate: 0.88, zoom: [1, 1.07], origin: '60% 38%', y: 260, enter: 'slow', film: true},
];
const ENTER: Record<Enter, number> = {cut: 0, soft: 4, dissolve: 7, push: 10, slow: 24};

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
// kitchen lettering: a soft old-style serif, no boxes. The colour says what the line is about:
// ember for the pain, milk white for the relief, gas-flame blue for what has to be shut off
type Tone = 'brasa' | 'leite' | 'gas';
const TONES: Record<Tone, {fill: string; glow: string; halo: string}> = {
	brasa: {fill: 'linear-gradient(180deg, #fff3cf 8%, #ffc04d 48%, #ff6a1f 92%)', glow: '255,122,26', halo: '255,70,0'},
	leite: {fill: 'linear-gradient(180deg, #ffffff 20%, #fff4dd 60%, #ffdfae 100%)', glow: '255,238,206', halo: '255,196,120'},
	gas: {fill: 'linear-gradient(180deg, #f2fbff 8%, #7fd4ff 50%, #2f8dff 95%)', glow: '64,164,255', halo: '0,92,255'},
};
// a flame never burns even: slow flicker, same result on every render
const flicker = (f: number) => 0.86 + 0.08 * Math.sin(f / 3.1) + 0.06 * Math.sin(f / 1.7 + 1.3);

const Glow: React.FC<{t: string; size: number; tone: Tone; f: number; at: number}> = ({t, size, tone, f, at}) => {
	const c = TONES[tone];
	const p = spring({frame: f - F(at), fps: MCLD_FPS, config: {damping: 200}, durationInFrames: 14});
	const flash = interpolate(f - F(at), [3, 9, 26], [0, 1, 0], clamp); // lights up, then settles
	const g = p * (flicker(f) + 0.7 * flash);
	return (
		<div style={{fontFamily: 'Panela', fontWeight: 900, fontVariationSettings: '"SOFT" 100, "WONK" 0, "opsz" 144', fontSize: size, lineHeight: 1.02, letterSpacing: '-0.01em', whiteSpace: 'nowrap', padding: '0 0.12em 0.06em', color: 'transparent', backgroundImage: c.fill, WebkitBackgroundClip: 'text', backgroundClip: 'text', opacity: p, transform: `translateY(${(1 - p) * 34}px) scale(${0.94 + 0.06 * p})`, filter: `blur(${(1 - p) * 9}px) drop-shadow(0 3px 3px rgba(20,6,0,0.75)) drop-shadow(0 0 ${14 * g}px rgba(${c.glow},${Math.min(1, 0.75 * g)})) drop-shadow(0 0 ${44 * g}px rgba(${c.halo},${Math.min(1, 0.6 * g)}))`}}>
			{t}
		</div>
	);
};
const Lead: React.FC<{t: string; size: number; f: number; at: number}> = ({t, size, f, at}) => (
	<div style={{fontFamily: 'Panela', fontStyle: 'italic', fontWeight: 650, fontVariationSettings: '"SOFT" 100, "WONK" 0, "opsz" 72', fontSize: size, lineHeight: 1.05, color: '#fff6e4', whiteSpace: 'nowrap', textShadow: '0 2px 5px rgba(20,6,0,0.9), 0 0 24px rgba(20,6,0,0.75), 0 0 30px rgba(255,214,150,0.35)'}}>
		{t.split(' ').map((w, k) => {
			const p = spring({frame: f - F(at) - k * 3, fps: MCLD_FPS, config: {damping: 200}, durationInFrames: 12});
			return (
				<span key={k} style={{display: 'inline-block', marginRight: '0.24em', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, filter: `blur(${(1 - p) * 6}px)`}}>
					{w}
				</span>
			);
		})}
	</div>
);

// `solo`: the lettering carries the same words as the caption, so the caption steps aside
type CardT = {to: number; top: number; solo?: boolean; tone: Tone; lead: [string, number, number]; big: [string, number, number]};
const CARDS: CardT[] = [
	{to: T(3.5), top: 1110, solo: true, tone: 'brasa', lead: ['Não é falta', T(1.92), 88], big: ['DE FORÇA', T(2.42), 178]},
	{to: T(36.4), top: 1080, solo: true, tone: 'brasa', lead: ['Alivia…', T(32.86), 104], big: ['E VOLTA', T(35.02), 190]},
	{to: T(45.4), top: 50, tone: 'leite', lead: ['O remédio limpa', T(42.4), 84], big: ['O QUE DERRAMOU', T(42.95), 110]},
	{to: T(51.7), top: 40, tone: 'brasa', lead: ['O fogo continua', T(45.9), 84], big: ['ACESO', T(46.65), 200]},
	{to: T(62.8), top: 50, tone: 'gas', lead: ['É preciso fechar', T(59.4), 84], big: ['O GÁS LÁ DENTRO', T(60.2), 108]},
	{to: T(70.3), top: 60, tone: 'leite', lead: ['Um pote', T(66.35), 88], big: ['FECHADO', T(66.75), 160]},
];
const Card: React.FC<CardT> = ({to, top, tone, lead, big}) => {
	const f = useCurrentFrame() + F(lead[1]);
	const out = interpolate(f, [F(to) - 8, F(to)], [1, 0], clamp);
	const shade = interpolate(f, [F(lead[1]), F(lead[1]) + 10], [0, 1], clamp);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: out}}>
			<div style={{position: 'absolute', left: -60, right: -60, top: -130, bottom: -130, opacity: shade, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(22,9,2,0.72) 0%, rgba(22,9,2,0.5) 45%, rgba(22,9,2,0) 100%)'}} />
			<div style={{position: 'relative'}}>
				<Lead t={lead[0]} at={lead[1]} size={lead[2]} f={f} />
			</div>
			<div style={{position: 'relative'}}>
				<Glow t={big[0]} at={big[1]} size={big[2]} tone={tone} f={f} />
			</div>
		</div>
	);
};
// the three daily fights on one line, the current one burning
const TRIO: {t: string; at: number}[] = [{t: 'A TAMPA', at: T(20.6)}, {t: 'A XÍCARA', at: T(21.3)}, {t: 'O BOTÃO', at: T(23.8)}];
const Trio: React.FC = () => {
	const f = useCurrentFrame() + F(TRIO[0].at);
	const now = TRIO.filter((x) => f >= F(x.at)).length - 1;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8}}>
			<div style={{position: 'absolute', left: -60, right: -60, top: -130, bottom: -110, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(22,9,2,0.75) 0%, rgba(22,9,2,0.5) 50%, rgba(22,9,2,0) 100%)'}} />
			{TRIO.map((x, k) => (
				<React.Fragment key={x.t}>
					{k ? <div style={{position: 'relative', fontFamily: 'Panela', fontWeight: 900, fontSize: 60, color: '#ffc04d', opacity: k <= now ? 0.9 : 0}}>·</div> : null}
					<div style={{position: 'relative'}}>
						{k === now ? (
							<Glow t={x.t} at={x.at} size={60} tone="brasa" f={f} />
						) : (
							<div style={{fontFamily: 'Panela', fontWeight: 900, fontVariationSettings: '"SOFT" 100, "WONK" 0, "opsz" 144', fontSize: 60, lineHeight: 1.02, letterSpacing: '-0.01em', whiteSpace: 'nowrap', padding: '0 0.12em 0.06em', color: '#fff0d6', opacity: k < now ? 0.75 : 0, textShadow: '0 2px 5px rgba(20,6,0,0.9)'}}>{x.t}</div>
						)}
					</div>
				</React.Fragment>
			))}
		</div>
	);
};

// captions: warm white, the word being said glows like an ember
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
const CAP = '0 0 6px rgba(20,6,0,0.95), 0 3px 9px rgba(20,6,0,0.9), 0 0 26px rgba(20,6,0,0.7)';
const PHRASES = phrases(WORDS);
const Captions: React.FC = () => {
	const f = useCurrentFrame();
	const k = PHRASES.findIndex((p, i) => {
		const end = Math.min(p[p.length - 1][2] + 0.45, PHRASES[i + 1]?.[0][1] ?? 99);
		return f >= F(p[0][1]) && f < F(end);
	});
	if (k < 0 || CARDS.some((c) => c.solo && f >= F(c.lead[1]) && f < F(c.to))) return null;
	// lower on the stove knob, so the hand turning it stays in view
	const top = f >= F(T(53.5)) - 12 && f < F(T(55.9)) ? 1298 : 1215;
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', textWrap: 'balance', fontFamily: 'Fala', fontWeight: 750, fontSize: 70, lineHeight: 1.12, color: '#fff8ea', textShadow: CAP} as React.CSSProperties}>
			<div>
				{PHRASES[k].map((w, i) => {
					const end = Math.max(F(w[1]) + 2, F(PHRASES[k][i + 1]?.[1] ?? w[2] + 0.1));
					const on = interpolate(f, [F(w[1]) - 2, F(w[1]) + 1, end, end + 4], [0, 1, 1, 0], clamp);
					return (
						<React.Fragment key={i}>
							{i ? ' ' : ''}
							<span style={{color: interpolateColors(on, [0, 1], ['#fff8ea', '#ffc65c']), textShadow: on > 0 ? `${CAP}, 0 0 ${22 * on}px rgba(255,128,20,${0.9 * on})` : CAP}}>{w[0]}</span>
						</React.Fragment>
					);
				})}
			</div>
		</div>
	);
};

// ---------- sound ----------
type Bed = {src: string; at: number; to: number; v: number; in?: number; out?: number; from?: number; rate?: number};
const BEDS: Bed[] = [
	// kitchen in the morning
	{src: 'sfx/passaros.mp3', at: 0, to: 12.4, v: 0.05, in: 0.2, out: 0.8},
	{src: 'sfx/passaros.mp3', at: 26.6, to: 30.5, v: 0.05, from: 3, in: 0.5, out: 0.5},
	// the sound of the takes themselves
	{src: 'sfx/esforco.mp3', at: 0, to: 2.45, v: 1, from: 0.1, in: 0.02, out: 0.1},
	{src: 'sfx/dedos.mp3', at: T(10.5), to: T(15.95), v: 0.3, from: 0.1, rate: 0.9, in: 0.1},
	{src: 'sfx/xicara.mp3', at: T(20.6), to: T(23.0), v: 0.28, from: 2.25, in: 0.1},
	{src: 'sfx/botao.mp3', at: T(23.0), to: T(24.35), v: 0.3, from: 0.2, in: 0.1, out: 0.3},
	// milk on the fire
	{src: 'sfx/ferve.mp3', at: LEITE, to: T(53.5) - 0.3, v: 0.085, in: 0.25, out: 0.3},
	{src: 'sfx/l1.mp3', at: LEITE, to: LEITE + 3.05, v: 0.42, in: 0.1, out: 0.25},
	{src: 'sfx/pano.mp3', at: LEITE + 3.7, to: LEITE + 6.9, v: 0.7, in: 0.15, out: 0.3},
	{src: 'sfx/l3.mp3', at: LEITE + 7.9, to: LEITE + 12, v: 0.42, rate: 1.2, in: 0.2, out: 0.03},
	{src: 'sfx/l3.mp3', at: LEITE + 12, to: T(53.5) - 0.3, v: 0.48, from: 4.95, in: 0.02, out: 0.3},
	{src: 'sfx/k.mp3', at: T(53.5) - 0.42, to: T(55.9), v: 0.42, in: 0.1},
	{src: 'sfx/drone.mp3', at: T(58.6), to: T(62.9), v: 0.2, in: 0.4, out: 0.6},
	{src: 'sfx/pote.mp3', at: T(65.2) + 0.1, to: T(65.2) + 0.7, v: 0.3},
	{src: 'sfx/mar.mp3', at: T(79) - 0.5, to: 94, v: 1.7, in: 1.2, out: 0.12},
];
// piano under everything: in after the first sentence, a little up when the gas is closed, almost gone with the jar alone, away before the cut
const PIANO_AT = T(3.3);
const piano = (f: number) =>
	interpolate(
		f + F(PIANO_AT),
		[PIANO_AT, PIANO_AT + 2, T(53.2), T(55), T(64.5), T(66), T(78.6), T(80), T(82), 93.2].map(F),
		[0, 0.34, 0.34, 0.5, 0.5, 0.14, 0.14, 0.36, 0.36, 0],
		clamp,
	);
// the editor's own effects (public/sfx_heitor): `hit` is where the peak lands, `pk`/`lvl` are the file's peak time and level, `db` the level wanted
type Hit = {src: string; hit: number; pk: number; lvl: number; db: number; len?: number};
const HITS: Hit[] = [
	{src: 'impact_bass', hit: T(2.44), pk: 0.08, lvl: -6, db: -22, len: 1.2},
	{src: 'swoosh_extra_short', hit: T(10.55), pk: 0.36, lvl: -24, db: -31},
	{src: 'swoosh_extra_short', hit: T(20.65), pk: 0.36, lvl: -24, db: -32},
	{src: 'swoosh_extra_short', hit: T(23.05), pk: 0.36, lvl: -24, db: -32},
	{src: 'long_sub_2', hit: T(35.04), pk: 0.9, lvl: -10, db: -20},
	{src: 'film_burn_01', hit: LEITE + 0.1, pk: 0.26, lvl: -24, db: -31},
	{src: 'riser_2', hit: T(53.5) + 0.5, pk: 1.6, lvl: -14, db: -29, len: 1.75},
	{src: 'whoosh_two', hit: T(58.75), pk: 0.52, lvl: -21, db: -28},
	{src: 'sub_zero', hit: T(60.25), pk: 0.72, lvl: -7, db: -21, len: 2.6},
	{src: 'long_sub_2', hit: T(73.3), pk: 0.9, lvl: -10, db: -25},
	{src: 'film_burn_02', hit: T(79) - 0.1, pk: 0.18, lvl: -17, db: -30},
];
// one dry touch per object, taken from the take where the hand puts it down
const TAPS: [string, number][] = [['b1', T(27.75) + 1.26 / 1.35], ['b2', T(29.24) - 0.08 + 0.968 / 1.45], ['b3', T(30.18) - 0.08 + 1.121 / 1.45], ['b4', T(31.38) - 0.08 + 1.129 / 1.45]];

export const Mcld02: React.FC = () => (
	<AbsoluteFill style={{background: '#111'}}>
		{SHOTS.map((s, k) => {
			const next = SHOTS[k + 1];
			const a = F(s.at);
			const b = next ? F(next.at) + ENTER[next.enter ?? 'cut'] : MCLD02_FRAMES;
			return (
				<Sequence key={k} from={a} durationInFrames={b - a}>
					<ShotView s={s} len={b - a} />
				</Sequence>
			);
		})}
		<AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 74%, rgba(20,6,0,0.5) 100%)'}} />
		{CARDS.map((c) => (
			<Sequence key={c.to} from={F(c.lead[1])} durationInFrames={F(c.to) - F(c.lead[1])}>
				<Card {...c} />
			</Sequence>
		))}
		<Sequence from={F(TRIO[0].at)} durationInFrames={F(T(25.2)) - F(TRIO[0].at)}>
			<Trio />
		</Sequence>
		<Captions />
		<Audio src={staticFile(`${D}/voz.mp3`)} />
		{BEDS.map((b, k) => {
			const n = F(b.to) - F(b.at);
			return (
				<Sequence key={`b${k}`} from={F(b.at)} durationInFrames={n}>
					<Audio src={staticFile(`${D}/${b.src}`)} startFrom={F(b.from ?? 0)} playbackRate={b.rate ?? 1} volume={(f) => b.v * interpolate(f, [0, F(b.in ?? 0) + 1], [0, 1], clamp) * interpolate(f, [n - F(b.out ?? 0.15) - 1, n], [1, 0], clamp)} />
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
		<Sequence from={F(PIANO_AT)}>
			<Audio src={staticFile('trilhas/sharon_mansur_piano_tales.mp3')} volume={piano} />
		</Sequence>
		{TAPS.map(([n, at]) => (
			<Sequence key={n} from={F(at) - 3} durationInFrames={18}>
				<Audio src={staticFile(`${D}/sfx/toque_${n}.mp3`)} volume={0.2} />
			</Sequence>
		))}
		{/* heartbeat inside the inflamed joint, stopping when the flame goes out */}
		<Sequence from={F(T(58.8))} durationInFrames={F(3.1)}>
			<Audio src={staticFile('sfx_heitor/heartbeat.mp3')} volume={(f) => interpolate(f, [0, F(2.2), F(3.1)], [0.2, 0.2, 0], clamp)} />
		</Sequence>
	</AbsoluteFill>
);
