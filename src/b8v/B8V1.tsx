import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Loop,
	OffthreadVideo,
	Sequence,
	continueRender,
	delayRender,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {WORDS} from './words';

export const B8_FPS = 30;
const F = (s: number) => Math.round(s * B8_FPS);

const fontHandle = delayRender('b8v-fonts');
new FontFace('B8Mont', `url(${staticFile('fonts/montserrat-var.ttf')})`, {weight: '100 900'})
	.load()
	.then((f) => {
		document.fonts.add(f);
		continueRender(fontHandle);
	});

// ---------- timeline ----------
// [start(s), clip, source start(s), variant]
type S = [number, string, number, number];
const SHOTS: S[] = [
	[0.0, 't01', 1.0, 1], [0.55, 'c03', 2.5, 2], [1.1, 'c04', 2.5, 1], [1.64, 'c05', 1.3, 0],
	[2.62, 'c06', 0.5, 1], [3.44, 'c07', 2.2, 0], [4.2, 'c06', 3.0, 2], [4.86, 'c08', 2.8, 0],
	[5.88, 'c09', 0.5, 1], [6.9, 'c10b', 1.0, 0], [7.82, 'c11', 2.0, 2], [8.86, 't01', 3.0, 0],
	[9.76, 'c18', 0.5, 1], [10.66, 'c12', 1.0, 0], [11.56, 'c12', 3.0, 2], [12.72, 'c36', 0.5, 1],
	[13.46, 'c12', 4.0, 3], [14.36, 'c13', 1.0, 0], [15.42, 'c14', 0.5, 1], [16.62, 'c15', 1.0, 0],
	[17.58, 'c14', 3.0, 2], [18.74, 'c16', 0.5, 0], [19.78, 'c17', 2.0, 1], [20.34, 't02', 0.6, 0],
	[21.42, 't02', 2.5, 2], [21.98, 'c16', 2.5, 1], [23.06, 'c18', 2.5, 0], [24.24, 'c09', 0.2, 2],
	[24.8, 'c10b', 3.0, 1], [26.08, 'c20', 0.5, 0], [27.2, 'c19', 1.5, 1], [27.76, 'c21', 1.0, 3],
	[28.88, 'c21', 3.5, 2], [29.58, 'c22', 0.8, 0], [30.42, 'c22', 2.5, 2], [31.46, 'c23', 1.0, 1],
	[32.22, 'c22', 3.8, 0], [33.0, 'c25', 0.3, 1], [34.02, 'c24', 1.0, 0], [35.04, 'c41', 0.5, 2],
	[36.02, 'c27', 0.5, 1], [37.2, 'c26b', 0.5, 0], [38.4, 'c26b', 3.0, 2], [39.16, 'c28', 1.0, 1],
	[40.44, 't01', 2.0, 2], [41.72, 'c09', 1.5, 0], [42.98, 'c27', 3.0, 1], [43.86, 'c38', 0.5, 0],
	[44.96, 'c34', 0.5, 1], [46.04, 'c34', 3.5, 2], [46.8, 'c29', 0.5, 0], [47.94, 'c29', 3.0, 2],
	[48.76, 'c35', 0.3, 1], [49.9, 'c36', 1.5, 0], [50.86, 'c12', 2.0, 3], [51.54, 'c13', 3.0, 1],
	[52.36, 'c33', 0.5, 0], [52.92, 'c33', 2.5, 2], [54.28, 'c07', 0.5, 1], [55.1, 'c30', 0.5, 0],
	[56.28, 'c31', 0.5, 1], [57.34, 'c31', 3.0, 2], [58.14, 'c32', 0.5, 0], [58.74, 'c32', 2.5, 2],
	[60.18, 'c06', 1.5, 1], [61.54, 'c33', 3.5, 0], [62.78, 'c05', 3.5, 1], [63.94, 'c07', 3.5, 2],
	[64.74, 'c06', 2.0, 0], [65.58, 'c34', 1.5, 1], [66.66, 'c09', 4.0, 2], [67.86, 'c39', 0.5, 0],
	[69.02, 'c35', 0.5, 1], [70.16, 'c35', 2.0, 2], [71.26, 'c36', 2.5, 0], [72.62, 'c36', 4.0, 2],
	[73.5, 'c37', 1.0, 1], [74.3, 'c37', 3.5, 2], [75.48, 'c27', 1.5, 0], [76.96, 'c26b', 2.0, 1],
	[77.7, 'c28', 3.0, 2], [78.58, 'c38', 1.5, 0], [79.46, 'c38', 3.5, 1],
];
export const CARD_AT = 80.28;
export const ASSISTA_AT = 85.0;
export const BASE_LEN = 95.57;
export const TIMER_LEN = 180;
export const b8Duration = F(BASE_LEN + TIMER_LEN);

const RAMP = 0.2; // seconds of fast start (acelera e freia)
const RATE = 2.6;

// keyword times for punch-in
const KEYS = WORDS.filter((w) => w[3]).map((w) => w[1]);

const Shot: React.FC<{clip: string; src: number; len: number; variant: number; t0: number; ramp: boolean}> = ({
	clip,
	src,
	len,
	variant,
	t0,
	ramp,
}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const rf = ramp ? F(RAMP) : 0;
	// base framing per variant: scale + origin
	const base = [1.0, 1.12, 1.22, 1.3][variant];
	const origin = ['50% 50%', '50% 40%', '50% 55%', '50% 65%'][variant];
	// entry punch (zoom out from 1.18 during ramp)
	const entry = ramp ? interpolate(f, [0, rf + 3], [1.18, 1], {extrapolateRight: 'clamp'}) : 1;
	const blur = ramp ? interpolate(f, [0, rf + 2], [9, 0], {extrapolateRight: 'clamp'}) : 0;
	// slow drift
	const drift = interpolate(t, [0, len], [1, 1.04]);
	// keyword punch-ins inside this shot
	let punch = 1;
	for (const k of KEYS) {
		const lt = k - t0;
		if (lt < -0.05 || lt > len) continue;
		const p = spring({frame: f - F(lt), fps: B8_FPS, config: {damping: 14, stiffness: 260}, durationInFrames: 10});
		punch = Math.max(punch, 1 + 0.09 * p);
	}
	const scale = base * entry * drift * punch;
	const srcStart = F(src);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: origin, filter: blur ? `blur(${blur}px)` : undefined}}>
				{rf > 0 ? (
					<Sequence durationInFrames={rf} layout="none">
						<OffthreadVideo src={staticFile(`b8v/c/${clip}.mp4`)} muted startFrom={srcStart} playbackRate={RATE} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					</Sequence>
				) : null}
				<Sequence from={rf} layout="none">
					<OffthreadVideo
						src={staticFile(`b8v/c/${clip}.mp4`)}
						muted
						startFrom={srcStart + Math.round(rf * RATE)}
						style={{width: '100%', height: '100%', objectFit: 'cover'}}
					/>
				</Sequence>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- captions ----------
const LIME = '#B8FF1F';
const outline =
	'-4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 5px 0 #000, 5px 0 0 #000, -5px 0 0 #000, 0 -5px 0 #000, 0 8px 14px rgba(0,0,0,0.6)';

const Captions: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const i = WORDS.findIndex((w, k) => t >= w[1] && (k + 1 >= WORDS.length ? t < CARD_AT : t < WORDS[k + 1][1]));
	if (i < 0) return null;
	const [txt, st, , key] = WORDS[i];
	const lf = f - F(st);
	const pop = key
		? interpolate(spring({frame: lf, fps: B8_FPS, config: {damping: 9, stiffness: 320}}), [0, 1], [0.55, 1])
		: interpolate(lf, [0, 3], [0.88, 1], {extrapolateRight: 'clamp'});
	const size = Math.min(128, Math.floor(960 / (txt.length * 0.8)));
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1180, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					fontFamily: 'B8Mont',
					fontWeight: 900,
					fontSize: size,
					color: key ? LIME : '#fff',
					textShadow: outline,
					transform: `scale(${pop}) rotate(${key ? -2 : 0}deg)`,
					letterSpacing: -1,
					whiteSpace: 'nowrap',
				}}
			>
				{txt}
			</div>
		</div>
	);
};

// ---------- end card + countdown ----------
const BROWN = '#3a1f14';
const RUST = '#a4522c';

export const Card: React.FC<{timer?: boolean}> = ({timer}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const inP = timer ? 1 : spring({frame: f, fps: B8_FPS, config: {damping: 200}, durationInFrames: 14});
	const assista = !timer && t >= ASSISTA_AT - CARD_AT;
	const swap = assista ? spring({frame: f - F(ASSISTA_AT - CARD_AT), fps: B8_FPS, config: {damping: 12}}) : 1;
	const bounce = Math.sin(f / 7) * 8;
	const remain = Math.max(0, TIMER_LEN - Math.floor(t));
	const mm = String(Math.floor(remain / 60)).padStart(2, '0');
	const ss = String(remain % 60).padStart(2, '0');
	return (
		<AbsoluteFill
			style={{
				background: 'radial-gradient(ellipse 80% 60% at 50% 45%, #f6ecdc 0%, #efdfc6 55%, #e3c9a6 100%)',
				opacity: inP,
				fontFamily: 'B8Mont',
			}}
		>
			<div
				style={{
					position: 'absolute',
					left: 98,
					top: timer ? 170 : 226,
					width: 884,
					height: 532,
					borderRadius: 34,
					overflow: 'hidden',
					boxShadow: '0 18px 40px rgba(60,30,10,0.35)',
					transform: `translateY(${(1 - inP) * 40}px)`,
				}}
			>
				<Loop durationInFrames={150}>
					<OffthreadVideo src={staticFile('b8v/thumb.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</Loop>
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
					<div style={{width: 128, height: 128, borderRadius: 64, border: '4px solid rgba(255,255,255,0.85)', background: 'rgba(0,0,0,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<div style={{marginLeft: 10, width: 0, height: 0, borderTop: '30px solid transparent', borderBottom: '30px solid transparent', borderLeft: '48px solid #fff'}} />
					</div>
				</AbsoluteFill>
				<div style={{position: 'absolute', left: 48, right: 48, bottom: 40, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.35)'}}>
					<div style={{width: `${timer ? 100 - (remain / TIMER_LEN) * 100 : 8}%`, height: '100%', borderRadius: 3, background: '#e9b46b'}} />
				</div>
			</div>
			{timer ? (
				<div style={{position: 'absolute', top: 780, left: 0, right: 0, textAlign: 'center'}}>
					<div style={{fontSize: 46, fontWeight: 800, color: BROWN, letterSpacing: 2}}>A APRESENTAÇÃO SAI DO AR EM</div>
					<div style={{marginTop: 18, fontSize: 210, fontWeight: 900, color: RUST, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>
						{mm}:{ss}
					</div>
				</div>
			) : (
				<div style={{position: 'absolute', top: 852, left: 0, right: 0, textAlign: 'center', transform: `scale(${0.85 + 0.15 * swap})`}}>
					<div style={{fontSize: assista ? 84 : 66, fontWeight: 900, color: '#1d120c', letterSpacing: 3, lineHeight: 1.05}}>{assista ? 'ASSISTA' : 'VEJA A'}</div>
					<div style={{fontSize: assista ? 118 : 72, fontWeight: 900, color: RUST, letterSpacing: 2, lineHeight: 1.05}}>{assista ? 'AGORA' : 'APRESENTAÇÃO'}</div>
				</div>
			)}
			<svg style={{position: 'absolute', left: 500, top: timer ? 1100 : 1120}} width="100" height="150" viewBox="0 0 100 150">
				<path d="M40 5 C 70 40, 95 60, 70 95 C 55 115, 45 120, 40 138" stroke={RUST} strokeWidth="3" fill="none" strokeDasharray="200" strokeDashoffset={interpolate(f % 60, [0, 40], [200, 0], {extrapolateRight: 'clamp'})} />
				<circle cx="40" cy="140" r="8" fill={RUST} />
			</svg>
			<div
				style={{
					position: 'absolute',
					left: 106,
					right: 106,
					top: 1296,
					height: 138,
					borderRadius: 40,
					background: 'linear-gradient(180deg, #4a281a, #2c160e)',
					boxShadow: '0 14px 30px rgba(40,20,8,0.45)',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					transform: `scale(${1 + 0.025 * Math.sin(f / 6)})`,
				}}
			>
				<div style={{color: '#fbf3e6', fontSize: 50, fontWeight: 800, letterSpacing: 3}}>TOQUE NO BOTÃO ABAIXO</div>
			</div>
			<div
				style={{
					position: 'absolute',
					left: 476,
					top: 1484 + bounce,
					width: 128,
					height: 128,
					borderRadius: 64,
					border: `3px solid ${RUST}`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				<svg width="60" height="70" viewBox="0 0 60 70">
					<path d="M30 6 L30 58 M10 40 L30 60 L50 40" stroke={RUST} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			</div>
		</AbsoluteFill>
	);
};

// ---------- sfx ----------
const Sfx: React.FC<{at: number; s: string; v: number; len?: number}> = ({at, s, v, len = 3}) => (
	<Sequence from={F(at)} durationInFrames={F(len)}>
		<Audio src={staticFile(`b8v/sfx/${s}`)} volume={v} />
	</Sequence>
);

const sfxList = (): {at: number; s: string; v: number; len?: number}[] => {
	const out: {at: number; s: string; v: number; len?: number}[] = [];
	SHOTS.forEach((sh, k) => {
		if (k === 0) return;
		if (k % 2 === 0 || k < 4) out.push({at: sh[0] - 0.08, s: k % 4 === 0 ? 'whoosh2.mp3' : 'whoosh.mp3', v: 0.32, len: 1.2});
	});
	WORDS.filter((w) => w[3]).forEach((w) => out.push({at: w[1], s: 'pop.mp3', v: 0.3, len: 0.6}));
	out.push({at: 0.55, s: 'tick.mp3', v: 0.4, len: 1.1});
	out.push({at: 67.86, s: 'tick.mp3', v: 0.4, len: 1.2});
	out.push({at: 0.05, s: 'drip.wav', v: 0.6, len: 0.5});
	out.push({at: 9.0, s: 'drip.wav', v: 0.5, len: 0.5});
	out.push({at: 33.4, s: 'drip.wav', v: 0.55, len: 0.5});
	out.push({at: 35.3, s: 'drip.wav', v: 0.55, len: 0.5});
	out.push({at: 35.75, s: 'drip.wav', v: 0.55, len: 0.5});
	out.push({at: 40.6, s: 'drip.wav', v: 0.45, len: 0.5});
	out.push({at: 1.15, s: 'flush.wav', v: 0.22, len: 3});
	out.push({at: CARD_AT - 0.1, s: 'whoosh2.mp3', v: 0.4, len: 1});
	out.push({at: ASSISTA_AT, s: 'pop.mp3', v: 0.4, len: 0.6});
	return out;
};
const SFX = sfxList();

export const B8V1: React.FC<{captions: boolean}> = ({captions}) => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SHOTS.map((sh, k) => {
				const end = k + 1 < SHOTS.length ? SHOTS[k + 1][0] : CARD_AT;
				const from = F(sh[0]);
				const dur = F(end) - from;
				const ramp = k % 2 === 0 || k < 4;
				return (
					<Sequence key={k} from={from} durationInFrames={dur}>
						<Shot clip={sh[1]} src={sh[2]} variant={sh[3]} len={end - sh[0]} t0={sh[0]} ramp={ramp} />
					</Sequence>
				);
			})}
			{captions ? (
				<Sequence durationInFrames={F(CARD_AT)}>
					<Captions />
				</Sequence>
			) : null}
			<Sequence from={F(CARD_AT)} durationInFrames={F(BASE_LEN - CARD_AT)}>
				<Card />
			</Sequence>
			<Sequence from={F(BASE_LEN)}>
				<Card timer />
			</Sequence>
			<Sequence durationInFrames={F(BASE_LEN)}>
				<Audio src={staticFile('b8v/base.mp3')} />
			</Sequence>
			{SFX.map((s, k) => (
				<Sfx key={k} {...s} />
			))}
		</AbsoluteFill>
	);
};

export const B8V1Com: React.FC = () => <B8V1 captions />;
export const B8V1Sem: React.FC = () => <B8V1 captions={false} />;
