import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {f, GOLD, Title, W} from './style';

export const T5_DURATION = f(6.8);

export const T5_WORDS: W[] = [
	['Se', 0.0, 0.18],
	['quiser', 0.18, 0.4],
	['aproveitar,', 0.4, 1.02],
	['é', 1.34, 1.4],
	['só', 1.4, 1.62],
	['selecionar', 1.62, 2.24],
	['a', 2.24, 2.3],
	['opção', 2.3, 2.56],
	['Desejada', 2.56, 3.12],
	['aqui', 3.12, 3.32],
	['abaixo', 3.32, 3.88],
	['e', 3.88, 4.04],
	['confirmar', 4.04, 4.72],
	['a', 4.72, 4.8],
	['inclusão', 4.8, 5.2],
	['do', 5.2, 5.26],
	['Cartilax', 5.26, 5.8],
	['no', 5.8, 5.96],
	['seu', 5.96, 6.08],
	['pedido.', 6.08, 6.52],
];

// bouncing gold arrow under "SELECIONE / a opção abaixo"
const Arrow: React.FC = () => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [8, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const y = Math.sin(frame / 5) * 10;
	return (
		<div style={{position: 'absolute', top: 1430, left: 0, right: 0, textAlign: 'center', opacity: o}}>
			<svg width="74" height="74" viewBox="0 0 24 24" style={{transform: `translateY(${y}px)`, filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.6))'}}>
				<path d="M12 21 3 11h6V3h6v8h6z" fill={GOLD} />
			</svg>
		</div>
	);
};

export const TrechoT5: React.FC<{legenda: boolean}> = () => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<OffthreadVideo
				src={staticFile('troca/t2/T2_10.mp4')}
				playbackRate={0.74}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover'}}
			/>
			<Title t={{at: 0, end: 6.8, l1: 'SELECIONE', l2: 'a opção abaixo'}} top={1150} />
			<Arrow />
			{/* original has no captions on this card */}
			<Audio src={staticFile('troca/t5/mix_t5.mp3')} />
		</AbsoluteFill>
	);
};
