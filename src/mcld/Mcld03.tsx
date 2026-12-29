import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, interpolateColors, random, spring, staticFile, useCurrentFrame} from 'remotion';
import type {W} from './words';
import {WORDS3 as WORDS} from './words3';

// Microlead 03 (the home camera clock): goes in front of the VSL (3:4 like the VSL), ends on a dry cut, no black
const MCLD_FPS = 30;
const LEN = 93.9;
export const MCLD03_FRAMES = Math.round(LEN * MCLD_FPS);
const F = (s: number) => Math.round(s * MCLD_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const D = 'mcld3';

const fh = delayRender('mcld3-fonts');
Promise.all(
	[
		new FontFace('Led', `url(${staticFile('fonts/handjet-var.woff2')})`, {weight: '100 900'}),
		new FontFace('Digito', `url(${staticFile('fonts/dseg7-bold.woff2')})`),
		new FontFace('Legenda', `url(${staticFile('fonts/chakra-petch-700.woff2')})`),
		new FontFace('Manha', `url(${staticFile('fonts/saira-condensed-800.woff2')})`),
	].map((x) => x.load()),
).then((all) => {
	all.forEach((x) => document.fonts.add(x));
	continueRender(fh);
});

// time in the narration -> time in the video (lead-in plus the breathing pauses added between ideas)
const PAUSES: [number, number][] = [[11.6, 0.5], [14.45, 0.45], [18.8, 0.45], [23.1, 0.3], [27.05, 0.7], [31.95, 0.3], [35.9, 0.35], [39.2, 0.5], [42.7, 0.25], [43.7, 0.3], [52.95, 0.3], [67.95, 0.6], [77.6, 0.5], [82.55, 0.4]];
const T = (v: number) => v + 1 + PAUSES.reduce((n, [at, d]) => n + (v >= at ? d : 0), 0);

// ---------- picture ----------
// glitch: the camera skips in time; jump: digital punch-in inside the same camera
type Enter = 'cut' | 'glitch' | 'soft' | 'dissolve' | 'light' | 'slow';
type Cam = {t: string; sec: number; name: string};
type Shot = {at: number; src: string; from: number; rate?: number; zoom?: [number, number]; origin?: string; enter?: Enter; cam?: Cam; still?: boolean};
const cam = (t: string, sec: number, name: string): Cam => ({t, sec, name});

const S04 = T(11.6) + 0.12;
const S07 = T(14.45) + 0.12;
const S11 = T(18.8) + 0.12;
const TESTE = T(27.05) - 0.45;
const PASSO = T(31.95) - 0.15;
const AVISO = T(35.9) - 0.2;
const DIA = T(39.2) - 0.25;
const JOELHO = T(48.0);
const CARTELA = T(63.9);
const OKI = T(67.95) - 0.25;
const ELA = T(77.6) - 0.2;
const SOL = T(82.55) - 0.35;

const SHOTS: Shot[] = [
	// gancho 06:02
	{at: 0, src: 's01', from: 1.0, cam: cam('06:02', 8, 'QUARTO')},
	{at: T(5.8), src: 's01', from: 7.8, zoom: [1.42, 1.5], origin: '70% 40%', cam: cam('06:02', 15, 'QUARTO')},
	{at: T(9.98) - 0.12, src: 's04', from: 0.2, cam: cam('06:02', 41, 'QUARTO')},
	// nove minutos, same angle
	{at: S04, src: 's04', from: 3.1, zoom: [1, 1.03], origin: '65% 45%', enter: 'glitch', cam: cam('06:04', 22, 'QUARTO')},
	{at: S07, src: 's07', from: 0.55, zoom: [1.03, 1.06], origin: '65% 45%', enter: 'glitch', cam: cam('06:07', 5, 'QUARTO')},
	{at: S11, src: 's11', from: 1.9, zoom: [1.06, 1.09], origin: '70% 50%', enter: 'glitch', cam: cam('06:11', 9, 'QUARTO')},
	{at: T(23.1) + 0.1, src: 's11', from: 6.2, rate: 0.62, zoom: [1.38, 1.46], origin: '78% 30%', cam: cam('06:11', 14, 'QUARTO')},
	// teste
	{at: TESTE, src: 't1', from: 0, zoom: [1, 1.07], origin: '45% 60%', enter: 'dissolve', still: true},
	{at: PASSO, src: 't2', from: 1.05, rate: 0.95, zoom: [1, 1.03], enter: 'dissolve'},
	{at: AVISO, src: 't1', from: 0, zoom: [1.12, 1.2], origin: '55% 62%', enter: 'dissolve', still: true},
	// o dia dela
	{at: DIA, src: 'c1', from: 0, enter: 'glitch', cam: cam('07:40', 12, 'COZINHA')},
	{at: T(42.7) - 0.05, src: 'c1', from: 4.0, zoom: [1.5, 1.56], origin: '92% 25%', cam: cam('07:40', 16, 'COZINHA')},
	{at: T(43.7) + 0.12, src: 'c1', from: 5.3, zoom: [1.04, 1.1], origin: '90% 60%', cam: cam('07:40', 17, 'COZINHA')},
	{at: JOELHO, src: 'c2', from: 0, enter: 'glitch', cam: cam('10:15', 30, 'SALA')},
	{at: T(52.95) - 0.05, src: 'c2b', from: 0.2, zoom: [1.14, 1.2], origin: '45% 88%', cam: cam('10:15', 36, 'SALA')},
	{at: T(57.9), src: 'c2', from: 4.6, zoom: [1.05, 1.1], origin: '60% 70%', cam: cam('10:15', 41, 'SALA')},
	{at: T(61.75), src: 'c2b', from: 6.4, zoom: [1.45, 1.53], origin: '42% 72%', cam: cam('10:15', 45, 'SALA')},
	{at: CARTELA, src: 'c3', from: 3.2, zoom: [1.12, 1.16], origin: '32% 100%', enter: 'glitch', cam: cam('14:30', 3, 'QUARTO')},
	// okinawa: no camera, no clock
	{at: OKI, src: 'o3', from: 0.15, zoom: [1, 1.03], enter: 'light'},
	{at: T(72.35), src: 'o1', from: 0.1, zoom: [1, 1.03], enter: 'dissolve'},
	{at: T(74.4), src: 'o2', from: 0.2, zoom: [1, 1.04], origin: '50% 35%', enter: 'dissolve'},
	// emenda
	{at: ELA, src: 's04', from: 6.3, zoom: [1.12, 1.16], origin: '65% 42%', enter: 'glitch', cam: cam('06:02', 48, 'QUARTO')},
	{at: T(79.1), src: 'o1', from: 2.5, zoom: [1.02, 1.05], enter: 'light'},
	{at: SOL, src: 'o4', from: 0.6, zoom: [1, 1.04], origin: '50% 40%', enter: 'slow'},
];
const ENTER: Record<Enter, number> = {cut: 0, glitch: 0, soft: 4, dissolve: 9, light: 12, slow: 26};

// test shot: the two clocks light up on the blank screens of the photo
const Relogios: React.FC<{second: boolean; f: number}> = ({second, f}) => {
	const a = interpolate(f, [6, 8, 10, 13], [0, 0.8, 0.3, 1], clamp);
	const blink = Math.floor(f / 15) % 2 ? 0.35 : 1;
	return (
		<>
			<div style={{position: 'absolute', left: 127, top: 773, width: 453, height: 188, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Digito', fontSize: 112, color: '#ff4a36', opacity: a, textShadow: '0 0 10px rgba(255,60,40,0.9), 0 0 34px rgba(255,30,10,0.7)'}}>
				06<span style={{opacity: blink}}>:</span>02
			</div>
			<div style={{position: 'absolute', left: 667, top: 454, width: 291, height: 584, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: a, borderRadius: 26, background: 'radial-gradient(ellipse at 50% 40%, #24466b 0%, #0c1a2b 100%)'}}>
				<div style={{fontFamily: 'Manha', fontSize: 122, lineHeight: 1, color: '#fff', textShadow: '0 0 22px rgba(160,210,255,0.6)'}}>{second ? '06:11' : '06:02'}</div>
			</div>
		</>
	);
};

const ShotView: React.FC<{s: Shot; len: number}> = ({s, len}) => {
	const f = useCurrentFrame();
	const n = ENTER[s.enter ?? 'cut'];
	const p = n ? interpolate(f, [0, n], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)}) : 1;
	const [a, b] = s.zoom ?? [1, 1];
	const z = interpolate(f, [0, len], [a, b], clamp);
	const g = s.enter === 'glitch' ? interpolate(f, [0, 5], [1, 0], clamp) : 0;
	const dx = g ? (random(`dx${s.src}${s.at}${f}`) - 0.5) * 70 * g : 0;
	const light = s.enter === 'light' ? interpolate(f, [0, 8, 26], [0, 0.85, 0], clamp) : 0;
	const film = !s.cam;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{opacity: p}}>
				<AbsoluteFill style={{transform: `translateX(${dx}px) scale(${z * (1 + 0.05 * g)})`, transformOrigin: s.origin ?? '50% 45%', filter: film ? 'contrast(1.04) saturate(1.04)' : `contrast(${1.03 + 0.25 * g}) brightness(${1.05 + 0.35 * g})`}}>
					{s.still ? (
						<>
							<Img src={staticFile(`${D}/i/${s.src}.jpg`)} style={{width: 1080, height: 1440}} />
							<Relogios second={s.at === AVISO} f={f} />
						</>
					) : (
						<OffthreadVideo src={staticFile(`${D}/i/${s.src}.mp4`)} muted startFrom={F(s.from)} playbackRate={s.rate ?? 1} style={{width: 1080, height: 1440}} />
					)}
				</AbsoluteFill>
				{film ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 62%, rgba(0,0,0,0.3) 100%)'}} /> : null}
			</AbsoluteFill>
			{g > 0
				? [0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: `${random(`y${s.at}${k}${f}`) * 100}%`, height: 8 + 60 * random(`h${s.at}${k}${f}`), background: 'rgba(210,230,255,0.24)', opacity: g}} />)
				: null}
			{light ? <AbsoluteFill style={{opacity: light, background: 'radial-gradient(ellipse at 70% 30%, #fffdf2 0%, #ffe9b0 45%, rgba(255,186,90,0.75) 100%)'}} /> : null}
		</AbsoluteFill>
	);
};

// ---------- the camera's own writing ----------
const OSD = '0 0 3px rgba(0,0,0,0.95), 0 3px 6px rgba(0,0,0,0.85)';
const CamHud: React.FC<{s: Shot}> = ({s}) => {
	const f = useCurrentFrame();
	const c = s.cam as Cam;
	const abs = f + F(s.at);
	const sec = Math.min(59, c.sec + Math.floor(f / MCLD_FPS));
	// the clock turns red and large for a moment when the hour jumps, and when the voice points at it
	const look = interpolate(abs, [F(T(9.9)), F(T(10.3)), F(T(11.35)), F(S04) - 1], [0, 1, 1, 0.55], clamp) * (abs < F(S04) ? 1 : 0);
	const jump = s.enter === 'glitch' ? interpolate(f, [0, 3, 34, 50], [1, 1, 1, 0], clamp) : 0;
	const on = Math.max(look, jump);
	const flick = s.enter === 'glitch' && f < 7 ? [0.15, 1, 0.3, 1, 0.5, 1, 1][f] : 1;
	const big = s.at > T(44) && s.at < OKI ? 0.1 : 0.42; // the list of signs is under it
	const breathe = 0.85 + 0.15 * Math.sin(f / 4);
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 270, background: 'linear-gradient(180deg, rgba(3,6,14,0.62) 0%, rgba(3,6,14,0) 100%)'}} />
			<div style={{position: 'absolute', left: 60, top: 52, fontFamily: 'Led', fontWeight: 600, fontSize: 48, lineHeight: 1, color: '#f4f7ff', textShadow: OSD, display: 'flex', alignItems: 'center', gap: 16}}>
				<div style={{width: 24, height: 24, borderRadius: 12, background: '#ff3b2e', opacity: Math.floor(abs / 18) % 2 ? 0.25 : 1, boxShadow: '0 0 14px rgba(255,50,30,0.9)'}} />
				{c.name}
			</div>
			<div style={{position: 'absolute', right: 56, top: 40, textAlign: 'right', opacity: flick, transform: `scale(${1 + big * on})`, transformOrigin: '100% 0%'}}>
				<div style={{position: 'absolute', left: -70, right: -70, top: -60, bottom: -50, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(3,6,14,0.72) 0%, rgba(3,6,14,0.5) 55%, rgba(3,6,14,0) 100%)'}} />
				<div style={{position: 'relative', display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 12, fontFamily: 'Digito', color: interpolateColors(on, [0, 1], ['#ffffff', '#ff5340']), textShadow: `${OSD}, 0 0 ${26 * on * breathe}px rgba(255,50,25,${0.95 * on}), 0 0 ${60 * on * breathe}px rgba(255,30,10,${0.6 * on})`}}>
					<span style={{fontSize: 92}}>{c.t}</span>
					<span style={{fontSize: 36, width: 62}}>{String(sec).padStart(2, '0')}</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------- lettering ----------
// alarm-clock lettering: LED dots that switch on like a digital clock; red for the warning, dawn light for the test
type Tone = 'alarme' | 'manha';
const TONES: Record<Tone, {c: string; core: string; glow: string}> = {
	alarme: {c: '#ff4f3c', core: '#ffd9d2', glow: '255,42,18'},
	manha: {c: '#ffe2a0', core: '#fffaf0', glow: '255,176,60'},
};
const turnOn = (k: number) => (k < 0 ? 0 : k < 9 ? [0.25, 0.9, 0.15, 0.7, 1, 0.45, 1, 0.85, 1][k] : 1);
const Led: React.FC<{t: string; size: number; tone?: Tone; at: number; f: number}> = ({t, size, tone = 'alarme', at, f}) => {
	const k = f - F(at);
	const c = TONES[tone];
	const o = turnOn(k);
	const g = o * (0.86 + 0.14 * Math.sin(f / 5)) * (1 + interpolate(k, [0, 6, 24], [0, 0.8, 0], clamp));
	return (
		<div style={{fontFamily: 'Led', fontWeight: 800, fontSize: size, lineHeight: 0.92, letterSpacing: '0.015em', whiteSpace: 'nowrap', color: interpolateColors(interpolate(k, [0, 22], [1, 0], clamp), [0, 1], [c.c, c.core]), opacity: o, textShadow: `0 3px 5px rgba(10,0,0,0.9), 0 0 ${9 * g}px rgba(${c.glow},${Math.min(1, 0.85 * g)}), 0 0 ${38 * g}px rgba(${c.glow},${Math.min(1, 0.65 * g)}), 0 0 ${90 * g}px rgba(${c.glow},${Math.min(1, 0.4 * g)})`}}>
			{t}
		</div>
	);
};
const Dark: React.FC<{o?: number; c?: string}> = ({o = 0.78, c = '6,4,12'}) => <div style={{position: 'absolute', left: -80, right: -80, top: -110, bottom: -110, background: `radial-gradient(ellipse 52% 50% at 50% 50%, rgba(${c},${o}) 0%, rgba(${c},${o * 0.75}) 50%, rgba(${c},0) 100%)`}} />;

type CardT = {to: number; top: number; lines: [string, number, number][]};
// both say what the voice says, so the caption steps aside
const CARDS: CardT[] = [
	{to: T(2.95), top: 985, lines: [['ACORDAR TRAVADA', T(0), 150], ['NÃO É NORMAL', T(1.42), 196]]},
	{to: T(27.05) - 0.4, top: 985, lines: [['9 MINUTOS', T(23.32), 236], ['PARA FICAR EM PÉ', T(25.4), 144]]},
];
const Card: React.FC<CardT> = ({to, top, lines}) => {
	const f = useCurrentFrame() + F(lines[0][1]);
	const out = interpolate(f, [F(to) - 6, F(to)], [1, 0], clamp);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top, opacity: out}}>
			<div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
				<Dark />
				{lines.map(([t, at, size]) => (
					<div key={t} style={{position: 'relative'}}>
						<Led t={t} at={at} size={size} f={f} />
					</div>
				))}
			</div>
		</div>
	);
};

// the test: two columns that fill in as the voice asks for each hour
const TESTE_AT = T(28.44);
const Teste: React.FC = () => {
	const f = useCurrentFrame() + F(TESTE_AT);
	const out = interpolate(f, [F(DIA) - 7, F(DIA) - 1], [1, 0], clamp);
	const col = (a: string, b: string, at: number) => (
		<div style={{width: 440, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
			<Led t={a} at={at} size={84} tone="manha" f={f} />
			<Led t={b} at={at} size={84} tone="manha" f={f} />
		</div>
	);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 48, opacity: out}}>
			<div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
				<Dark c="24,10,4" />
				<div style={{position: 'relative'}}>
					<Led t="O TESTE" at={TESTE_AT} size={164} tone="manha" f={f} />
				</div>
				<div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20}}>
					{col('A HORA EM', 'QUE ACORDOU', T(30.2))}
					<Led t="×" at={T(33.2)} size={120} f={f} />
					{col('A HORA DO', '1º PASSO', T(33.4))}
				</div>
			</div>
		</div>
	);
};

// the signs stay on the camera screen like an alarm log
const SINAIS: [string, number][] = [
	['RIGIDEZ DE MANHÃ', T(44.16)],
	['DOR SEM ESFORÇO', T(55.46)],
	['ESTALOS E “AREIA”', T(58.16)],
	['INCHAÇO SEM MOTIVO', T(61.9)],
	['REMÉDIO QUE PARA DE FAZER EFEITO', T(64.08)],
];
const Sinais: React.FC = () => {
	const f = useCurrentFrame() + F(SINAIS[0][1]);
	const out = interpolate(f, [F(OKI) - 5, F(OKI)], [1, 0], clamp);
	const n = SINAIS.filter((x) => f >= F(x[1])).length;
	const h = interpolate(f, SINAIS.flatMap(([, at]) => [F(at) - 1, F(at) + 7]), SINAIS.flatMap((_, k) => [k, k + 1]), clamp);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, opacity: out}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 240 + h * 80, background: 'linear-gradient(180deg, rgba(4,5,12,0.84) 0%, rgba(4,5,12,0.72) 72%, rgba(4,5,12,0) 100%)'}} />
			<div style={{position: 'absolute', left: 60, top: 168}}>
				{SINAIS.slice(0, n).map(([t, at], k) => {
					const p = interpolate(f, [F(at) + 1, F(at) + 9], [0, 1], clamp);
					const last = k === n - 1;
					const heat = interpolate(f, [F(at), F(at) + 8, F(at) + 50, F(at) + 66], [1, 1, 1, last ? 0.75 : 0], clamp);
					return (
						<div key={t} style={{height: 80, display: 'flex', alignItems: 'center', gap: 20, opacity: turnOn(f - F(at))}}>
							<svg width={54} height={54} viewBox="0 0 54 54" style={{filter: `drop-shadow(0 0 ${8 + 8 * heat}px rgba(255,42,18,0.9))`, flex: 'none'}}>
								<path d="M8 29 L21 42 L47 12" fill="none" stroke="#ff5340" strokeWidth={9} strokeLinecap="square" strokeDasharray={60} strokeDashoffset={60 * (1 - p)} />
							</svg>
							<div style={{fontFamily: 'Led', fontWeight: 700, fontSize: 78, lineHeight: 1, letterSpacing: '0.005em', whiteSpace: 'nowrap', color: interpolateColors(heat, [0, 1], ['#f4f0f2', '#ff8a78']), textShadow: `0 2px 4px rgba(0,0,0,0.95), 0 0 ${26 * heat}px rgba(255,42,18,${0.85 * heat})`}}>{t}</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};

// okinawa leaves the camera world: clean letters lit by the sunrise
const OK_AT = T(69.4);
const OK_TO = T(74.35);
const Okinawa: React.FC = () => {
	const f = useCurrentFrame() + F(OK_AT);
	const out = interpolate(f, [F(OK_TO) - 7, F(OK_TO)], [1, 0], clamp);
	const row = (t: string, at: number, size: number, sun?: boolean, ls = '0.01em') => {
		const p = spring({frame: f - F(at), fps: MCLD_FPS, config: {damping: 200}, durationInFrames: 18});
		return (
			<div style={{position: 'relative', fontFamily: 'Manha', fontSize: size, lineHeight: 1, letterSpacing: ls, whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 26}px)`, color: sun ? 'transparent' : '#fffaf0', backgroundImage: sun ? 'linear-gradient(180deg, #fffdf0 15%, #ffd976 60%, #ff9d3c 100%)' : undefined, WebkitBackgroundClip: sun ? 'text' : undefined, backgroundClip: sun ? 'text' : undefined, filter: `blur(${(1 - p) * 8}px) drop-shadow(0 3px 5px rgba(40,16,0,0.85)) drop-shadow(0 0 22px rgba(255,190,90,${sun ? 0.75 : 0.45}))`}}>{t}</div>
		);
	};
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 975, opacity: out}}>
			<div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
				<Dark c="34,14,2" o={0.66} />
				{row('OKINAWA, JAPÃO', OK_AT, 84, false, '0.12em')}
				{row('90 ANOS', T(71.5), 212, true)}
				{row('SEM AJUDA PARA LEVANTAR', T(73.0), 90)}
			</div>
		</div>
	);
};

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
const HIDE: [number, number][] = [...CARDS.map((c): [number, number] => [c.lines[0][1], c.to]), [T(69.3), OK_TO]];
const CAP = '0 0 6px rgba(2,4,12,0.95), 0 3px 9px rgba(2,4,12,0.9), 0 0 26px rgba(2,4,12,0.7)';
const Captions: React.FC = () => {
	const f = useCurrentFrame();
	const k = PHRASES.findIndex((p, i) => {
		const end = Math.min(p[p.length - 1][2] + 0.45, PHRASES[i + 1]?.[0][1] ?? 99);
		return f >= F(p[0][1]) && f < F(end);
	});
	if (k < 0 || HIDE.some(([a, b]) => f >= F(a) && f < F(b))) return null;
	// red like the clock on the camera, sunlight outside of it
	const warm = (f >= F(TESTE) && f < F(DIA)) || (f >= F(OKI) && f < F(ELA)) || f >= F(T(79.1));
	const [hot, glow] = warm ? ['#ffd57a', '255,170,50'] : ['#ff7a66', '255,50,25'];
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: 1210, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', textWrap: 'balance', fontFamily: 'Legenda', fontSize: 66, lineHeight: 1.14, color: '#fff', textShadow: CAP} as React.CSSProperties}>
			<div>
				{PHRASES[k].map((w, i) => {
					const end = Math.max(F(w[1]) + 2, F(PHRASES[k][i + 1]?.[1] ?? w[2] + 0.1));
					const on = interpolate(f, [F(w[1]) - 2, F(w[1]) + 1, end, end + 4], [0, 1, 1, 0], clamp);
					return (
						<React.Fragment key={i}>
							{i ? ' ' : ''}
							<span style={{color: interpolateColors(on, [0, 1], ['#ffffff', hot]), textShadow: on > 0 ? `${CAP}, 0 0 ${22 * on}px rgba(${glow},${0.9 * on})` : CAP}}>{w[0]}</span>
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
	// the room: air, a wall clock far away, the alarm in the first seconds
	{src: 'quarto', at: 0, to: TESTE + 0.4, v: 2.2, in: 0.05, out: 0.6},
	{src: 'alarme', at: 0, to: T(4.2), v: 1.7, in: 0.02, out: 1.6},
	{src: 'relogio', at: T(3.4), to: TESTE, v: 0.1, from: 0, in: 1, out: 0.4},
	{src: 'quarto', at: DIA, to: OKI + 0.1, v: 2.2, from: 32, rate: 0.9, in: 0.05, out: 0.2},
	// the takes' own sound
	{src: 's01', at: 0, to: T(9.98) - 0.12, v: 1.8, from: 1.0, in: 0.1},
	{src: 's04', at: T(9.98) - 0.12, to: S04, v: 0.8, from: 0.2, in: 0.05},
	{src: 's04', at: S04, to: S07, v: 1.1, from: 3.1, in: 0.05},
	{src: 's07', at: S07, to: S11, v: 2, from: 0.55, in: 0.05},
	{src: 's11', at: S11, to: T(23.1) + 0.1, v: 1.5, from: 1.9, in: 0.05},
	{src: 't2', at: PASSO, to: AVISO, v: 0.7, from: 1.05, rate: 0.95, in: 0.1},
	{src: 'c1', at: DIA, to: T(42.7) - 0.05, v: 0.7, from: 0, in: 0.05},
	{src: 'c1', at: T(43.7) + 0.12, to: JOELHO, v: 0.6, from: 5.3, in: 0.05},
	{src: 'c2b', at: T(52.95) - 0.05, to: T(52.95) + 4.3, v: 0.5, from: 0.2, in: 0.05},
	{src: 'c2b', at: T(58.22), to: T(58.22) + 0.75, v: 0.11, from: 4.95, in: 0.01}, // the joint cracks on the word
	{src: 'c3', at: CARTELA, to: OKI, v: 0.4, from: 3.2, in: 0.05},
	{src: 'o3', at: OKI, to: T(72.35), v: 0.32, from: 0.15, in: 0.3, out: 0.3},
	{src: 'o1', at: T(72.35), to: T(74.4), v: 0.5, from: 0.1, in: 0.1, out: 0.3},
	{src: 'o2', at: T(74.4), to: ELA, v: 0.22, from: 0.2, in: 0.1, out: 0.03},
	{src: 'quarto', at: ELA, to: T(79.1), v: 2.4, from: 5, in: 0.02, out: 0.1},
	{src: 'relogio', at: ELA, to: T(79.1), v: 0.1, from: 0, in: 0.02, out: 0.1},
	{src: 'mar', at: T(79.1), to: LEN, v: 0.75, in: 1.6, out: 0.12},
];
// slow piano: in with the test, low under the signs, opens with okinawa (the track itself opens at 60 s), gone before the cut
const PIANO_AT = TESTE + 0.15;
const PIANO_FROM = 60 - (OKI - PIANO_AT);
const piano = (f: number) =>
	interpolate(
		f + F(PIANO_AT),
		[PIANO_AT, PIANO_AT + 1.5, DIA - 0.2, DIA + 1, OKI - 0.4, OKI + 0.6, T(77.1), ELA + 0.1, T(79.1), T(80.2), T(82.6), T(86.0)].map(F),
		[0, 0.75, 0.75, 0.55, 0.55, 0.42, 0.42, 0.12, 0.14, 0.36, 0.34, 0],
		clamp,
	);
// the editor's own effects (public/sfx_heitor): `hit` is where the peak lands, `pk`/`lvl` are the file's peak time and level, `db` the level wanted
type Hit = {src: string; hit: number; pk: number; lvl: number; db: number; len?: number};
const HITS: Hit[] = [
	{src: 'impact_bass', hit: T(1.44), pk: 0.08, lvl: -6, db: -21, len: 1.2},
	{src: 'swoosh_extra_short', hit: T(10.1), pk: 0.36, lvl: -24, db: -30},
	{src: 'long_sub_2', hit: T(23.34), pk: 0.9, lvl: -10, db: -20},
	{src: 'film_burn_01', hit: TESTE + 0.2, pk: 0.26, lvl: -24, db: -31},
	{src: 'sub_zero', hit: T(42.95), pk: 0.72, lvl: -7, db: -21, len: 2.2},
	{src: 'long_sub_2', hit: T(50.5), pk: 0.9, lvl: -10, db: -24},
	...SINAIS.map(([, at]): Hit => ({src: 'scroll', hit: at + 0.03, pk: 0.26, lvl: -9, db: -27, len: 0.6})),
	{src: 'riser_2', hit: OKI + 0.15, pk: 1.6, lvl: -14, db: -28, len: 1.8},
	{src: 'film_burn_02', hit: OKI + 0.2, pk: 0.18, lvl: -17, db: -27},
	{src: 'white_magic_-_shield_goes_down__exposed', hit: T(71.6), pk: 5.88, lvl: -12, db: -31, len: 7.5},
	{src: 'film_burn_02', hit: T(79.1) + 0.2, pk: 0.18, lvl: -17, db: -30},
	{src: 'epic_swishes_simple', hit: SOL + 0.35, pk: 0.68, lvl: -13, db: -31},
];
// one tick at every jump of the clock
const TICKS: [number, number][] = [[S04, 1.1], [S07, 1.1], [S11, 1.1], [DIA, 0.8], [JOELHO, 0.8], [CARTELA, 0.8], [ELA, 0.8]];

export const Mcld03: React.FC = () => (
	<AbsoluteFill style={{background: '#111'}}>
		{SHOTS.map((s, k) => {
			const next = SHOTS[k + 1];
			const a = F(s.at);
			const end = next ? F(next.at) : MCLD03_FRAMES;
			const b = next ? end + ENTER[next.enter ?? 'cut'] : end;
			return (
				<Sequence key={k} from={a} durationInFrames={b - a}>
					<ShotView s={s} len={b - a} />
				</Sequence>
			);
		})}
		<AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 72%, rgba(3,5,14,0.55) 100%)'}} />
		{CARDS.map((c) => (
			<Sequence key={c.to} from={F(c.lines[0][1])} durationInFrames={F(c.to) - F(c.lines[0][1])}>
				<Card {...c} />
			</Sequence>
		))}
		<Sequence from={F(TESTE_AT)} durationInFrames={F(DIA) - F(TESTE_AT)}>
			<Teste />
		</Sequence>
		<Sequence from={F(SINAIS[0][1])} durationInFrames={F(OKI) - F(SINAIS[0][1])}>
			<Sinais />
		</Sequence>
		{SHOTS.map((s, k) =>
			s.cam ? (
				<Sequence key={`c${k}`} from={F(s.at)} durationInFrames={F(SHOTS[k + 1].at) - F(s.at)}>
					<CamHud s={s} />
				</Sequence>
			) : null,
		)}
		<Sequence from={F(OK_AT)} durationInFrames={F(OK_TO) - F(OK_AT)}>
			<Okinawa />
		</Sequence>
		<Captions />
		<Audio src={staticFile(`${D}/voz.mp3`)} />
		{BEDS.map((b, k) => {
			const n = F(b.to) - F(b.at);
			return (
				<Sequence key={`b${k}`} from={F(b.at)} durationInFrames={n}>
					<Audio src={staticFile(`${D}/sfx/${b.src}.mp3`)} startFrom={F(b.from ?? 0)} playbackRate={b.rate ?? 1} volume={(f) => b.v * interpolate(f, [0, F(b.in ?? 0) + 1], [0, 1], clamp) * interpolate(f, [n - F(b.out ?? 0.15) - 1, n], [1, 0], clamp)} />
				</Sequence>
			);
		})}
		{HITS.map((h, k) => {
			const n = F(h.len ?? h.pk + 1.2);
			const start = Math.max(0, F(h.hit - h.pk));
			return (
				<Sequence key={`h${k}`} from={start} durationInFrames={n}>
					<Audio src={staticFile(`sfx_heitor/${h.src}.mp3`)} volume={(f) => 10 ** ((h.db - h.lvl) / 20) * interpolate(f, [n - 8, n], [1, 0], clamp)} />
				</Sequence>
			);
		})}
		{TICKS.map(([at, v]) => (
			<React.Fragment key={at}>
				<Sequence from={F(at)} durationInFrames={14}>
					<Audio src={staticFile(`${D}/sfx/tique.mp3`)} volume={v} />
				</Sequence>
				<Sequence from={F(at) - 1} durationInFrames={20}>
					<Audio src={staticFile(`${D}/sfx/troca.mp3`)} volume={v * 0.2} />
				</Sequence>
			</React.Fragment>
		))}
		<Sequence from={F(PIANO_AT)}>
			<Audio src={staticFile('trilhas/tales_of_the_mind_128_kbps.mp3')} startFrom={F(PIANO_FROM)} volume={piano} />
		</Sequence>
		{/* a slow heartbeat while the voice says what builds up inside the joints */}
		<Sequence from={F(T(48.3))} durationInFrames={F(4.3)}>
			<Audio src={staticFile('sfx_heitor/heartbeat.mp3')} volume={(f) => interpolate(f, [0, F(0.6), F(3.4), F(4.3)], [0, 0.16, 0.16, 0], clamp)} />
		</Sequence>
	</AbsoluteFill>
);
