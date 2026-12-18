import React from 'react';
import {
	AbsoluteFill,
	Audio,
	OffthreadVideo,
	Sequence,
	continueRender,
	delayRender,
	random,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {B8_FPS, BASE_LEN, CARD_AT, Card} from './B8V1';
import {PHRASES, phraseEnd} from './phrases';

// Edição 5 — fita VHS caseira anos 90.
const F = (s: number) => Math.round(s * B8_FPS);
export const b8v5Duration = F(BASE_LEN);
const vid = (n: string) => staticFile(`b8v5/c/${n}.mp4`);
const sfx = (n: string) => staticFile(`b8v5/sfx/${n}`);

const fh = delayRender('b8v5-font');
new FontFace('B5VT', `url(${staticFile('fonts/vt323.ttf')})`).load().then((ff) => {
	document.fonts.add(ff);
	continueRender(fh);
});

type Tr = 'track' | 'cut' | 'ff';
// [start, clip, src, transition-in, rate]
const SHOTS: [number, string, number, Tr, number?][] = [
	[0.0, 'v14', 0.3, 'cut'],
	[1.2, 'v01', 0.3, 'track'],
	[2.62, 'v03', 0.3, 'cut'],
	[4.6, 'v01', 2.5, 'track'],
	[5.88, 'v12', 0.3, 'cut'],
	[7.72, 'v09', 0.5, 'track'],
	[9.76, 'v02', 0.3, 'cut'],
	[12.72, 'v16', 0.4, 'track'],
	[15.42, 'v07', 0.3, 'cut'],
	[18.74, 'v07', 2.6, 'track'],
	[20.34, 'v05', 0.4, 'cut'],
	[21.42, 'v05', 2.4, 'track'],
	[23.06, 'v02', 2.6, 'cut'],
	[24.8, 'v04', 0.3, 'track'],
	[26.08, 'v04', 2.5, 'cut'],
	[27.58, 'v06', 0.3, 'ff', 2],
	[29.58, 'v09', 2.0, 'track'],
	[31.46, 'v08', 0.3, 'cut'],
	[33.0, 'v13', 0.3, 'track'],
	[34.74, 'v13', 2.5, 'cut'],
	[36.02, 'v06', 2.3, 'ff', 2],
	[37.2, 'v08', 2.0, 'track'],
	[38.4, 'v15', 0.3, 'cut'],
	[40.44, 'v09', 3.2, 'track'],
	[41.72, 'v02', 1.2, 'cut'],
	[43.64, 'v05', 1.2, 'track'],
	[45.26, 'v15', 2.4, 'cut'],
	[46.8, 'v14', 2.0, 'track'],
	[48.76, 'v07', 1.4, 'cut'],
	[50.02, 'v16', 2.0, 'track'],
	[52.92, 'v12', 1.8, 'cut'],
	[54.68, 'v11', 0.3, 'track'],
	[56.08, 'v12', 1.5, 'cut'],
	[57.34, 'v12', 3.2, 'track'],
	[58.74, 'v01', 3.0, 'cut'],
	[60.18, 'v03', 1.2, 'track'],
	[61.54, 'v16', 1.0, 'cut'],
	[63.14, 'v07', 2.4, 'track'],
	[65.58, 'v02', 2.8, 'cut'],
	[67.56, 'v06', 0.3, 'track'],
	[68.64, 'v04', 1.5, 'cut'],
	[71.26, 'v16', 2.6, 'track'],
	[73.5, 'v11', 2.6, 'cut'],
	[75.48, 'v08', 3.0, 'track'],
	[76.72, 'v13', 1.6, 'cut'],
	[78.28, 'v15', 1.2, 'track'],
];

// clips with framing problems: v04 has burned-in text at the bottom, v03/v05 have rounded borders
const FRAME: Record<string, {scale: number; origin: string}> = {
	v04: {scale: 1.32, origin: '50% 0%'},
	v03: {scale: 1.14, origin: '50% 50%'},
	v05: {scale: 1.14, origin: '50% 50%'},
};

const TRACK = 7;

const Shot: React.FC<{clip: string; src: number; len: number; tr: Tr; rate: number}> = ({clip, src, len, tr, rate}) => {
	const f = useCurrentFrame();
	const s = Math.max(0, Math.min(src, 4.85 - len * rate));
	const fr = FRAME[clip] ?? {scale: 1.06, origin: '50% 50%'};
	const v = (
		<OffthreadVideo
			src={vid(clip)}
			muted
			startFrom={F(s)}
			playbackRate={rate}
			style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${fr.scale})`, transformOrigin: fr.origin}}
		/>
	);
	// tracking glitch at the start: whole picture jumps vertically and bands shear
	const tracking = (tr === 'track' && f < TRACK) || tr === 'ff';
	if (!tracking) return <AbsoluteFill>{v}</AbsoluteFill>;
	const amt = tr === 'ff' ? 0.55 : 1 - f / TRACK;
	const r = (k: string) => random(`${k}-${clip}-${f}`);
	const jump = tr === 'ff' ? 0 : (r('j') - 0.5) * 260 * amt;
	const bands = Array.from({length: tr === 'ff' ? 4 : 5}).map((_, i) => {
		const y = r(`y${i}`) * 1920;
		const h = 30 + r(`h${i}`) * (tr === 'ff' ? 70 : 160);
		const dx = (r(`x${i}`) - 0.3) * 220 * amt;
		return {y, h, dx};
	});
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translateY(${jump}px)`, filter: `saturate(${1 - 0.5 * amt}) brightness(${1 + 0.25 * amt})`}}>{v}</AbsoluteFill>
			{bands.map((b, i) => (
				<AbsoluteFill key={i} style={{clipPath: `inset(${b.y}px 0 ${Math.max(0, 1920 - b.y - b.h)}px 0)`, transform: `translate(${b.dx}px, ${jump}px)`}}>
					{v}
					<AbsoluteFill style={{background: 'rgba(255,255,255,0.18)', mixBlendMode: 'screen'}} />
				</AbsoluteFill>
			))}
			{bands.slice(0, 2).map((b, i) => (
				<div
					key={`n${i}`}
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: (b.y + 400) % 1920,
						height: 8 + r(`nh${i}`) * 18,
						background: `repeating-linear-gradient(90deg, rgba(255,255,255,0.85) 0 ${2 + r('a') * 6}px, rgba(0,0,0,0.6) ${4 + r('b') * 8}px ${10 + r('c') * 14}px)`,
						opacity: 0.8 * Math.max(amt, 0.5),
					}}
				/>
			))}
		</AbsoluteFill>
	);
};

// tape grain, scanlines, washed colour, rolling noise bar, head-switching noise at the bottom
const VHS: React.FC = () => {
	const f = useCurrentFrame();
	const roll = ((f * 9) % 2400) - 240;
	return (
		<>
			<AbsoluteFill style={{background: 'rgba(40,60,90,0.10)', mixBlendMode: 'screen'}} />
			<AbsoluteFill style={{background: 'rgba(255,190,140,0.10)', mixBlendMode: 'multiply'}} />
			<svg style={{position: 'absolute', inset: 0, opacity: 0.22, mixBlendMode: 'overlay'}} width={1080} height={1920}>
				<filter id={`g${f}`}>
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 97} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter={`url(#g${f})`} />
			</svg>
			<AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 2px, rgba(0,0,0,0) 2px 5px)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: roll, height: 150, background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.06), rgba(255,255,255,0))'}} />
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					bottom: 0,
					height: 26,
					transform: `translateX(${(random(`hs${f}`) - 0.5) * 40}px)`,
					background: `repeating-linear-gradient(90deg, rgba(255,255,255,0.5) 0 3px, rgba(0,0,0,0.5) 3px ${7 + Math.floor(random(`hw${f}`) * 9)}px)`,
					opacity: 0.55,
				}}
			/>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.5) 100%)'}} />
		</>
	);
};

const OSD_STYLE: React.CSSProperties = {
	position: 'absolute',
	fontFamily: 'B5VT',
	color: '#fff',
	fontSize: 72,
	letterSpacing: 2,
	textShadow: '3px 3px 0 rgba(0,0,0,0.85)',
};

const FF_RANGES: [number, number][] = [
	[27.58, 29.58],
	[36.02, 37.2],
];

const OSD: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const ff = FF_RANGES.some(([a, b]) => t >= a && t < b);
	const afterFF = FF_RANGES.some(([, b]) => t >= b && t < b + 2.2);
	const showPlay = t < 4 || afterFF || (t >= CARD_AT && t < CARD_AT + 2.5);
	const blink = Math.floor(f / 15) % 2 === 0;
	// tape counter
	const sec = Math.floor(t) + 732;
	const counter = `${Math.floor(sec / 3600)}:${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
	return (
		<>
			{ff ? (
				<div style={{...OSD_STYLE, left: 70, top: 110, fontSize: 96}}>▶▶</div>
			) : showPlay ? (
				<div style={{...OSD_STYLE, left: 70, top: 110}}>PLAY ▶</div>
			) : null}
			<div style={{...OSD_STYLE, right: 70, top: 110, display: 'flex', alignItems: 'center', gap: 16}}>
				REC
				<span style={{color: '#ff2a2a', opacity: blink ? 1 : 0.15}}>●</span>
			</div>
			<div style={{...OSD_STYLE, left: 70, bottom: 120, fontSize: 56}}>SP {counter}</div>
			<div style={{...OSD_STYLE, right: 70, bottom: 120, fontSize: 56}}>14 MAR 1996</div>
			{ff ? (
				<div style={{...OSD_STYLE, left: 0, right: 0, top: 860, textAlign: 'center', fontSize: 140, opacity: blink ? 0.9 : 0.6}}>▶▶</div>
			) : null}
		</>
	);
};

const Caption: React.FC<{text: string}> = ({text}) => (
	<div style={{position: 'absolute', left: 70, right: 70, top: 1300, display: 'flex', justifyContent: 'center'}}>
		<div
			style={{
				fontFamily: 'B5VT',
				color: '#fff',
				fontSize: 86,
				lineHeight: 0.98,
				textAlign: 'center',
				textTransform: 'uppercase',
				textShadow: '5px 5px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000',
			}}
		>
			{text}
		</div>
	</div>
);

export const B8V5: React.FC = () => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{filter: 'saturate(0.68) contrast(0.88) brightness(1.06) sepia(0.12) blur(0.7px)'}}>
				{SHOTS.map((s, k) => {
					const next = k + 1 < SHOTS.length ? SHOTS[k + 1][0] : CARD_AT;
					return (
						<Sequence key={k} from={F(s[0])} durationInFrames={F(next) - F(s[0])}>
							<Shot clip={s[1]} src={s[2]} len={next - s[0]} tr={s[3]} rate={s[4] ?? 1} />
						</Sequence>
					);
				})}
				<Sequence from={F(CARD_AT)}>
					<Card />
				</Sequence>
			</AbsoluteFill>
			{/* tape cut: two black frames + click on 'cut' transitions */}
			{SHOTS.map((s, k) =>
				k > 0 && s[3] === 'cut' ? (
					<Sequence key={`c${k}`} from={F(s[0])} durationInFrames={2}>
						<AbsoluteFill style={{background: '#050505'}} />
					</Sequence>
				) : null,
			)}
			{PHRASES.map(([st, txt], k) => {
				const en = phraseEnd(k, CARD_AT);
				return (
					<Sequence key={k} from={F(st)} durationInFrames={F(en) - F(st)}>
						<Caption text={txt} />
					</Sequence>
				);
			})}
			<VHS />
			<OSD />
			<Audio src={staticFile('b8v/base.mp3')} />
			<Audio src={sfx('hiss.mp3')} volume={0.1} />
			<Sequence from={0} durationInFrames={20}>
				<Audio src={sfx('vcr.mp3')} volume={0.8} />
			</Sequence>
			<Sequence from={0} durationInFrames={F(1.2)}>
				<Audio src={sfx('static.mp3')} volume={0.3} />
			</Sequence>
			{SHOTS.map((s, k) => {
				if (k === 0) return null;
				if (s[3] === 'cut')
					return (
						<Sequence key={`a${k}`} from={F(s[0])} durationInFrames={10}>
							<Audio src={sfx('vcr2.mp3')} volume={0.45} />
						</Sequence>
					);
				if (s[3] === 'track')
					return (
						<Sequence key={`a${k}`} from={F(s[0])} durationInFrames={14}>
							<Audio src={sfx('static2.mp3')} volume={0.28} />
						</Sequence>
					);
				return null;
			})}
			{FF_RANGES.map(([a, b], k) => (
				<React.Fragment key={`ff${k}`}>
					<Sequence from={F(a)} durationInFrames={F(b - a)}>
						<Audio src={sfx('rewind.mp3')} volume={0.35} playbackRate={0.9} />
					</Sequence>
					<Sequence from={F(a)} durationInFrames={F(b - a)}>
						<Audio src={sfx('hiss.mp3')} volume={0.3} />
					</Sequence>
					<Sequence from={F(b)} durationInFrames={10}>
						<Audio src={sfx('vcr.mp3')} volume={0.6} />
					</Sequence>
				</React.Fragment>
			))}
			<Sequence from={F(CARD_AT)} durationInFrames={10}>
				<Audio src={sfx('vcr.mp3')} volume={0.6} />
			</Sequence>
		</AbsoluteFill>
	);
};
