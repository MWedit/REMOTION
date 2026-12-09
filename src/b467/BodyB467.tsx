import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Img,
	interpolate,
	OffthreadVideo,
	Sequence,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {IMPACT, SANS} from '../foia/theme';
import {Word, WORDS} from './captions';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);

// Duração da voz em off do body + CTA (body_cta.mp3 = 79,57 s)
export const B467_BODY_DURATION = f(79.57);

type Clip = {src: string; at: number; len: number; from?: number};

// Linha do tempo em segundos, alinhada às pausas da voz em off.
const CLIPS: Clip[] = [
	{src: 'INS', at: 0, len: 1, from: 1.2}, // esguicho de 1 s logo depois do gancho
	{src: 'B1', at: 1, len: 6.3, from: 0.5},
	{src: 'B2', at: 7.3, len: 6.65},
	{src: 'B3', at: 13.95, len: 8.95},
	{src: 'H1396', at: 22.9, len: 4.2, from: 4.7}, // B4: copo quase cheio em cima do laudo
	{src: 'B5', at: 27.1, len: 5.1},
	{src: 'B6', at: 32.2, len: 8.4, from: 0.4},
	{src: 'B7', at: 40.6, len: 7.2, from: 0.5},
	{src: 'B8', at: 47.8, len: 5.4, from: 0.3},
	// B9: mãos na pia + esguicho + copo dourado
	{src: 'B1', at: 53.2, len: 4.5},
	{src: 'INS', at: 57.7, len: 2.9},
	{src: 'B9', at: 60.6, len: 2.2, from: 7.8},
	{src: 'B10', at: 62.8, len: 5.6, from: 0.2},
	{src: 'CTA1', at: 68.4, len: 4.5, from: 0.4},
];
const CARD_AT = 72.9;

const ClipView: React.FC<{clip: Clip}> = ({clip}) => (
	<OffthreadVideo
		src={staticFile(`b467/${clip.src}.mp4`)}
		startFrom={f(clip.from ?? 0)}
		muted
		style={{width: '100%', height: '100%', objectFit: 'cover'}}
	/>
);

const EndCard: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = spring({frame, fps, config: {damping: 200}});
	const bob = Math.sin((frame / fps) * Math.PI * 2 * 1.2) * 18;
	return (
		<AbsoluteFill style={{background: '#14110E'}}>
			<AbsoluteFill
				style={{
					alignItems: 'center',
					paddingTop: 170,
					transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
					opacity: pop,
				}}
			>
				<Img
					src={staticFile('b467/caneta.png')}
					style={{
						width: 760,
						borderRadius: 36,
						boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
					}}
				/>
			</AbsoluteFill>
			{/* seta para o botão */}
			<AbsoluteFill
				style={{
					justifyContent: 'flex-end',
					alignItems: 'center',
					paddingBottom: 90,
				}}
			>
				<svg
					width="170"
					height="200"
					viewBox="0 0 170 200"
					style={{transform: `translateY(${bob}px)`, opacity: pop}}
				>
					<path
						d="M85 10 V150 M25 95 L85 160 L145 95"
						stroke="#F2D33B"
						strokeWidth="26"
						strokeLinecap="round"
						strokeLinejoin="round"
						fill="none"
					/>
				</svg>
			</AbsoluteFill>
			{/* selo ENCENAÇÃO */}
			<div
				style={{
					position: 'absolute',
					top: 70,
					right: 60,
					padding: '10px 22px',
					border: '4px solid rgba(255,255,255,0.85)',
					borderRadius: 12,
					color: 'rgba(255,255,255,0.9)',
					fontFamily: SANS,
					fontWeight: 600,
					fontSize: 34,
					letterSpacing: 4,
					background: 'rgba(0,0,0,0.35)',
				}}
			>
				ENCENAÇÃO
			</div>
		</AbsoluteFill>
	);
};

// Legenda palavra a palavra: mostra o grupo de até 4 palavras da frase atual
// e destaca a palavra falada.
export const Captions: React.FC<{words: Word[]; cardAt?: number}> = ({
	words: WORDS,
	cardAt = Infinity,
}) => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	let idx = WORDS.findIndex((w) => t >= w.s && t < w.e);
	if (idx === -1) {
		// nas pausas, mantém a última palavra falada da mesma frase
		const prev = WORDS.map((w, i) => ({w, i})).filter(({w}) => w.e <= t);
		const last = prev[prev.length - 1];
		if (!last || t - last.w.e > 0.6) return null;
		idx = last.i;
	}
	const line = WORDS[idx].line;
	const lineWords = WORDS.map((w, i) => ({w, i})).filter(
		({w}) => w.line === line,
	);
	const pos = lineWords.findIndex(({i}) => i === idx);
	const groupStart = Math.floor(pos / 4) * 4;
	const group = lineWords.slice(groupStart, groupStart + 4);
	const onCard = t >= cardAt;
	return (
		<AbsoluteFill
			style={{
				justifyContent: onCard ? 'flex-end' : 'flex-start',
				alignItems: 'center',
				paddingTop: onCard ? 0 : 1180,
				paddingBottom: onCard ? 330 : 0,
			}}
		>
			<div
				style={{
					maxWidth: 940,
					textAlign: 'center',
					fontFamily: IMPACT,
					fontSize: 92,
					lineHeight: 1.12,
					textTransform: 'uppercase',
					color: 'white',
					WebkitTextStroke: '10px black',
					paintOrder: 'stroke fill',
					textShadow: '0 6px 18px rgba(0,0,0,0.55)',
				}}
			>
				{group.map(({w, i}) => (
					<span
						key={i}
						style={{color: i === idx ? '#F2D33B' : 'white', marginRight: 22}}
					>
						{w.w}
					</span>
				))}
			</div>
		</AbsoluteFill>
	);
};

export const BodyB467: React.FC<{legenda: boolean}> = ({legenda}) => {
	return (
		<AbsoluteFill style={{background: 'black'}}>
			{CLIPS.map((c, i) => (
				<Sequence key={i} from={f(c.at)} durationInFrames={f(c.at + c.len) - f(c.at)}>
					<ClipView clip={c} />
				</Sequence>
			))}
			<Sequence from={f(CARD_AT)}>
				<EndCard />
			</Sequence>
			<Audio src={staticFile('b467/body_cta.mp3')} />
			{legenda ? <Captions words={WORDS} cardAt={CARD_AT} /> : null}
		</AbsoluteFill>
	);
};
