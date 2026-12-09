import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {Captions, f, W} from './style';

export const L1209_DURATION = f(8.7);

// whisper word timings of the presenter clip 1209_14
const WORDS: W[] = [
	['Por', 0.0, 0.12],
	['isso,', 0.12, 0.38],
	['se', 0.64, 0.8],
	['você', 0.8, 0.98],
	['também', 0.98, 1.42],
	['sente', 1.42, 1.7],
	['desconfortos', 1.7, 2.54],
	['nas', 2.54, 2.66],
	['articulações', 2.66, 3.56],
	['ou', 3.56, 3.88],
	['simplesmente', 3.88, 4.26],
	['deseja', 4.26, 4.94],
	['incluir', 4.94, 5.46],
	['esse', 5.46, 5.58],
	['cuidado', 5.58, 5.96],
	['na', 5.96, 6.16],
	['sua', 6.16, 6.32],
	['rotina,', 6.32, 6.8],
	['eu', 6.9, 6.94],
	['quero', 6.94, 7.1],
	['te', 7.1, 7.22],
	['fazer', 7.22, 7.44],
	['uma', 7.44, 7.62],
	['proposta.', 7.62, 8.18],
];

export const Legenda1209: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<OffthreadVideo src={staticFile('troca/extra/1209_14.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		<Captions words={WORDS} gold={['articulações', 'proposta']} />
	</AbsoluteFill>
);
