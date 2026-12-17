import React from 'react';
import {
	AbsoluteFill,
	Audio,
	OffthreadVideo,
	Sequence,
	continueRender,
	delayRender,
	interpolate,
	staticFile,
	useCurrentFrame,
} from 'remotion';

export const H36_FPS = 30;

const fontHandle = delayRender('h36-fonts');
Promise.all([
	new FontFace('H36Bebas', `url(${staticFile('fonts/bebas.ttf')})`).load(),
	new FontFace('H36Mont', `url(${staticFile('fonts/montserrat-var.ttf')})`, {
		weight: '100 900',
	}).load(),
]).then((fs) => {
	fs.forEach((f) => document.fonts.add(f));
	continueRender(fontHandle);
});

// word timings from the new voice (s)
type W = [string, number];
const WORDS: W[] = [
	['O', 0.0], ['CHÁ', 0.28], ['DO', 0.44],
	['CRAVO', 0.66], ['PARA', 0.88],
	['PRÓSTATA', 1.08], ['INCHADA', 1.46],
	['JÁ', 1.88], ['PASSOU', 2.1], ['DE', 2.26],
	['VINTE', 2.58], ['E', 2.78], ['SETE', 2.9],
	['MILHÕES', 3.14], ['DE', 3.72],
	['VISUALIZAÇÕES', 3.96],
	['E', 4.94], ['QUEM', 5.02],
	['EXPERIMENTOU', 5.16],
	['PERCEBEU', 5.72], ['DIFERENÇA', 6.22],
	['NO', 6.46], ['JATO', 6.64],
	['DESDE', 6.94], ['O', 7.26],
	['PRIMEIRO', 7.48], ['DIA', 7.74],
];
const GROUPS = [3, 2, 2, 3, 3, 2, 1, 2, 1, 2, 2, 2, 2];

export const FLASH_AT = 7.94;
export const H36_LEN = FLASH_AT + 0.3;
export const h36Duration = Math.round(H36_LEN * H36_FPS);

const groups = (() => {
	const out: {words: W[]; start: number; end: number}[] = [];
	let i = 0;
	for (const n of GROUPS) {
		const ws = WORDS.slice(i, i + n);
		i += n;
		out.push({words: ws, start: ws[0][1], end: 0});
	}
	out.forEach((g, k) => (g.end = k + 1 < out.length ? out[k + 1].start : FLASH_AT + 1));
	return out;
})();

const YEL = '#F0F000';
const capShadow =
	'0 0 3px #000, 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 3px 0 #000, 3px 0 0 #000, 4px 6px 7px rgba(0,0,0,0.8)';

const Captions: React.FC<{t: number}> = ({t}) => {
	const g = groups.find((x) => t >= x.start && t < x.end);
	if (!g) return null;
	const all = WORDS;
	const activeIdx = all.findIndex((w, k) => t >= w[1] && (k + 1 >= all.length || t < all[k + 1][1]));
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 1459,
				transform: 'translateY(-50%)',
				display: 'flex',
				justifyContent: 'center',
			}}
		>
			<div
				style={{
					maxWidth: 620,
					textAlign: 'center',
					fontFamily: 'H36Mont',
					fontWeight: 900,
					fontSize: 71,
					lineHeight: 1.08,
					letterSpacing: -0.5,
					color: '#fff',
					textShadow: capShadow,
				}}
			>
				{g.words.map((w, k) => {
					const idx = all.indexOf(w);
					return (
						<span key={k} style={{color: idx === activeIdx ? YEL : '#fff'}}>
							{w[0]}
							{k < g.words.length - 1 ? ' ' : ''}
						</span>
					);
				})}
			</div>
		</div>
	);
};

const Title: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			left: 0,
			right: 0,
			top: 436,
			transform: 'translateY(-50%)',
			textAlign: 'center',
			fontFamily: 'H36Bebas',
			fontSize: 114,
			letterSpacing: 1,
			WebkitTextStroke: '4px #E8F600',
			color: '#E8F600',
			whiteSpace: 'nowrap',
			textShadow:
				'0 0 4px #000, 4px 4px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 4px 0 #000, 4px 0 0 #000, 6px 8px 10px rgba(0,0,0,0.85)',
		}}
	>
		<span style={{display: 'inline-block', transform: 'skewX(-9deg)'}}>PRÓSTATA ENFERRUJADA?</span>
	</div>
);

const Flash: React.FC<{t: number}> = ({t}) => {
	const p = interpolate(t, [FLASH_AT - 0.02, FLASH_AT + 0.1, H36_LEN], [0, 1, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	if (p <= 0) return null;
	return (
		<AbsoluteFill
			style={{
				opacity: p,
				background:
					'radial-gradient(ellipse 70% 60% at 55% 45%, #fffef6 0%, #fffbe0 45%, rgba(255,230,120,0.92) 75%, rgba(250,200,60,0.85) 100%)',
				mixBlendMode: 'screen',
			}}
		/>
	);
};

export const H36: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / H36_FPS;
	const burn = interpolate(t, [FLASH_AT - 0.05, FLASH_AT + 0.12], [1, 2.2], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const blur = interpolate(t, [FLASH_AT, FLASH_AT + 0.15], [0, 14], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{filter: `brightness(${burn}) blur(${blur}px)`}}>
				<OffthreadVideo src={staticFile('h36/torneira.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
			{t < FLASH_AT + 0.08 ? <Title /> : null}
			{t < FLASH_AT + 0.08 ? <Captions t={t} /> : null}
			<Flash t={t} />
			<Audio src={staticFile('h36/voz.mp3')} />
			<Sequence from={Math.round((FLASH_AT - 2.52) * H36_FPS)} durationInFrames={Math.round(2.52 * H36_FPS)}>
				<Audio
					src={staticFile('h36/riser.mp3')}
					volume={(f) => interpolate(f, [0, 40, 75], [0, 0.18, 0.42], {extrapolateRight: 'clamp'})}
				/>
			</Sequence>
			<Sequence from={Math.round(FLASH_AT * H36_FPS)}>
				<Audio src={staticFile('h36/impact.wav')} volume={0.9} />
			</Sequence>
		</AbsoluteFill>
	);
};
