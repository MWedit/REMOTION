import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {B8_FPS, BASE_LEN, CARD_AT, Card} from './B8V1';
import {PHRASES, phraseEnd} from './phrases';

// Edição 4 — POV, phone in hand. Real time, jump cuts, whip pans, handheld shake.
const F = (s: number) => Math.round(s * B8_FPS);
export const b8v4Duration = F(BASE_LEN);
const vid = (n: string) => staticFile(`b8v4/c/${n}.mp4`);
const sfx = (n: string) => staticFile(`b8v4/sfx/${n}`);

// [start, clip, src]
const SHOTS: [number, string, number][] = [
	[0.0, 'p03', 0.3],
	[1.4, 'p01', 0.2],
	[2.62, 'p02', 0.3],
	[4.2, 'p02', 2.6],
	[5.88, 'p16', 0.3],
	[7.72, 'p11', 1.0],
	[9.76, 'p04', 0.3],
	[11.2, 'p04', 2.6],
	[12.72, 'p15', 1.4],
	[14.0, 'p05', 0.3],
	[15.42, 'p06', 0.3],
	[17.12, 'p06', 2.2],
	[18.74, 'p06', 3.3],
	[20.34, 'p07', 0.4],
	[21.42, 'p07', 2.2],
	[23.06, 'p13', 0.3],
	[24.8, 'p13', 2.5],
	[26.08, 'p08', 0.3],
	[27.58, 'p08', 2.6],
	[28.6, 'p09', 0.3],
	[29.58, 'p11', 1.8],
	[31.46, 'p10', 0.3],
	[33.0, 'p10', 2.5],
	[34.74, 'p11', 3.2],
	[36.02, 'p01', 2.6],
	[37.2, 'p12', 2.8],
	[38.4, 'p17', 0.4],
	[40.44, 'p11', 0.2],
	[41.72, 'p17', 2.6],
	[43.64, 'p09', 2.0],
	[45.26, 'p07', 3.3],
	[46.8, 'p05', 2.5],
	[48.76, 'p06', 1.2],
	[50.02, 'p04', 1.9],
	[52.92, 'p15', 0.3],
	[54.68, 'p14', 0.3],
	[56.08, 'p15', 3.0],
	[57.34, 'p16', 2.0],
	[58.74, 'p16', 3.4],
	[60.18, 'p02', 1.2],
	[61.54, 'p03', 2.5],
	[63.14, 'p06', 2.4],
	[65.58, 'p13', 1.2],
	[67.56, 'p10', 1.4],
	[68.64, 'p01', 1.0],
	[71.26, 'p04', 1.4],
	[73.5, 'p17', 1.4],
	[75.48, 'p12', 3.4],
	[76.72, 'p10', 3.3],
	[78.28, 'p13', 2.9],
];

const WHIP = 5; // frames on each side of a scene change

// handheld noise: sum of slow sines, deterministic
const shake = (f: number, seed: number) =>
	Math.sin(f * 0.21 + seed) * 0.55 + Math.sin(f * 0.53 + seed * 2.1) * 0.3 + Math.sin(f * 1.31 + seed * 3.7) * 0.15;

const Shot: React.FC<{clip: string; src: number; len: number; whipIn: boolean; whipOut: boolean; dir: number; k: number}> = ({clip, src, len, whipIn, whipOut, dir, k}) => {
	const f = useCurrentFrame();
	const total = F(len);
	const s = Math.max(0, Math.min(src, 4.85 - len));
	// jump-cut punch: alternate small scale between consecutive shots of the same clip
	const base = k % 2 ? 1.09 : 1.04;
	// whip pan: zoom-in + sideways push + blur, never reveals the frame edge
	let w = 0;
	let side = 0;
	if (whipIn && f < WHIP) {
		w = Math.pow(1 - f / WHIP, 2);
		side = -dir;
	}
	if (whipOut && f > total - WHIP) {
		w = Math.pow((f - (total - WHIP)) / WHIP, 2);
		side = dir;
	}
	const sc = base + 0.6 * w;
	const tx = side * (sc - 1) * 520 * w;
	const blur = 28 * w;
	// focus hunting on some shots
	const hunt = k % 3 === 0 ? interpolate(f, [0, 4, 9, 14], [7, 1.5, 4, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
	return (
		<AbsoluteFill style={{transform: `translateX(${tx}px) scale(${sc})`, filter: `blur(${Math.max(blur, hunt)}px)`}}>
			<OffthreadVideo src={vid(clip)} muted startFrom={F(s)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		</AbsoluteFill>
	);
};

// split a phrase into short chunks (≤ 3–4 words), timed by character count
const chunks = (() => {
	const out: [number, number, string][] = [];
	PHRASES.forEach(([st, txt], k) => {
		const en = phraseEnd(k, CARD_AT);
		const words = txt.split(' ');
		const groups: string[] = [];
		let cur: string[] = [];
		words.forEach((w) => {
			cur.push(w);
			if (cur.join(' ').length >= 14 || cur.length >= 4) {
				groups.push(cur.join(' '));
				cur = [];
			}
		});
		if (cur.length) {
			if (groups.length && cur.join(' ').length < 6) groups[groups.length - 1] += ' ' + cur.join(' ');
			else groups.push(cur.join(' '));
		}
		const tot = groups.reduce((a, g) => a + g.length, 0);
		let t = st;
		groups.forEach((g) => {
			const d = ((en - st) * g.length) / tot;
			out.push([t, t + d, g.replace(/[,.…]+$/, '')]);
			t += d;
		});
	});
	return out;
})();

const Caption: React.FC<{text: string}> = ({text}) => {
	const f = useCurrentFrame();
	const pop = interpolate(f, [0, 3], [0.9, 1], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div
				style={{
					marginTop: 260,
					background: '#fff',
					color: '#000',
					fontFamily: 'B8Mont',
					fontWeight: 600,
					fontSize: 54,
					lineHeight: 1.18,
					padding: '12px 22px 14px',
					borderRadius: 12,
					maxWidth: 820,
					textAlign: 'center',
					transform: `scale(${pop})`,
				}}
			>
				{text}
			</div>
		</AbsoluteFill>
	);
};

type Fx = [number, string, number, number?];
const SFX: Fx[] = [
	[0.05, 'switch.mp3', 0.5],
	[1.5, 'switch.mp3', 0.8],
	[1.45, 'steps.mp3', 0.55],
	[2.75, 'door.mp3', 0.55],
	[4.25, 'steps.mp3', 0.4],
	[7.75, 'hose.mp3', 0.35, 2.0],
	[9.9, 'clink.mp3', 0.35],
	[14.1, 'door.mp3', 0.3],
	[20.5, 'clink.mp3', 0.3],
	[23.1, 'steps.mp3', 0.45],
	[26.1, 'boil.mp3', 0.55],
	[26.1, 'bubbles.mp3', 0.25],
	[27.9, 'switch.mp3', 0.6],
	[28.65, 'clink.mp3', 0.6],
	[29.6, 'hose.mp3', 0.45, 1.9],
	[31.5, 'door.mp3', 0.4],
	[31.6, 'steps.mp3', 0.45],
	[34.76, 'hose.mp3', 0.45, 1.3],
	[36.05, 'steps.mp3', 0.4],
	[40.46, 'hose.mp3', 0.35, 1.3],
	[43.68, 'clink.mp3', 0.55],
	[46.85, 'door.mp3', 0.3],
	[50.1, 'clink.mp3', 0.35],
	[52.95, 'door.mp3', 0.3],
	[54.75, 'clink.mp3', 0.3],
	[57.4, 'clink.mp3', 0.25],
	[60.2, 'door.mp3', 0.45],
	[61.6, 'switch.mp3', 0.5],
	[65.6, 'steps.mp3', 0.4],
	[68.7, 'steps.mp3', 0.4],
	[71.3, 'clink.mp3', 0.3],
	[78.3, 'steps.mp3', 0.4],
];

export const B8V4: React.FC = () => {
	const f = useCurrentFrame();
	// whole-frame handheld shake (stronger while walking)
	const sx = shake(f, 1.3) * 9;
	const sy = shake(f, 4.2) * 7;
	const rot = shake(f, 7.7) * 0.6;
	const scenes = SHOTS.map((s, k) => (k > 0 && SHOTS[k - 1][1] === s[1] ? false : k > 0));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg) scale(1.05)`}}>
				{SHOTS.map((s, k) => {
					const next = k + 1 < SHOTS.length ? SHOTS[k + 1][0] : CARD_AT;
					const whipIn = scenes[k];
					const whipOut = k + 1 < SHOTS.length ? scenes[k + 1] : false;
					const dir = random(`dir${k}`) > 0.5 ? 1 : -1;
					return (
						<Sequence key={k} from={F(s[0])} durationInFrames={F(next) - F(s[0])}>
							<Shot clip={s[1]} src={s[2]} len={next - s[0]} whipIn={whipIn} whipOut={whipOut} dir={k + 1 < SHOTS.length ? (random(`dir${k + 1}`) > 0.5 ? 1 : -1) : dir} k={k} />
						</Sequence>
					);
				})}
			</AbsoluteFill>
			{chunks.map(([a, b, txt], k) => (
				<Sequence key={k} from={F(a)} durationInFrames={Math.max(1, F(b) - F(a))}>
					<Caption text={txt} />
				</Sequence>
			))}
			<Sequence from={F(CARD_AT)}>
				<Card />
			</Sequence>
			<Audio src={staticFile('b8v/base.mp3')} />
			{SHOTS.map((s, k) =>
				k > 0 && SHOTS[k - 1][1] !== s[1] ? (
					<Sequence key={`w${k}`} from={Math.max(0, F(s[0]) - 4)} durationInFrames={12}>
						<Audio src={sfx('swish.mp3')} volume={0.45} />
					</Sequence>
				) : null,
			)}
			{SFX.map(([at, n, v, len], k) => (
				<Sequence key={k} from={F(at)} durationInFrames={F(len ?? 3)}>
					<Audio src={sfx(n)} volume={v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
