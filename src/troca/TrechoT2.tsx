import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BigCount, Captions, f, GOLD_GRAD, SANS, Title, TitleSpec, W} from './style';

export const T2_DURATION = f(43.2);

// word timings from the new cloned voice (whisper)
const WORDS: W[] = [
	['E', 0.0, 0.12],
	['sabe', 0.12, 0.32],
	['o', 0.32, 0.4],
	['que', 0.4, 0.5],
	['é', 0.5, 0.56],
	['interessante?', 0.56, 0.96],
	['Muitos', 1.56, 1.88],
	['homens', 1.88, 2.26],
	['passam', 2.26, 2.64],
	['tanto', 2.64, 3.02],
	['tempo', 3.02, 3.34],
	['preocupados', 3.34, 4.0],
	['com', 4.0, 4.22],
	['um', 4.22, 4.32],
	['determinado', 4.32, 4.84],
	['aspecto', 4.84, 5.36],
	['da', 5.36, 5.48],
	['saúde', 5.48, 5.88],
	['que', 5.88, 6.28],
	['acabam', 6.28, 6.58],
	['se', 6.58, 6.7],
	['esquecendo', 6.7, 7.16],
	['de', 7.16, 7.36],
	['cuidar', 7.36, 7.7],
	['de', 7.7, 7.84],
	['outras', 7.84, 8.14],
	['partes', 8.14, 8.58],
	['importantes', 8.58, 9.2],
	['do', 9.2, 9.44],
	['próprio', 9.44, 9.7],
	['corpo.', 9.7, 10.12],
	['Foi', 10.48, 10.68],
	['justamente', 10.68, 11.14],
	['pensando', 11.14, 11.7],
	['nisso', 11.7, 12.14],
	['que', 12.14, 12.36],
	['eu', 12.36, 12.48],
	['quero', 12.48, 12.6],
	['te', 12.6, 12.72],
	['apresentar', 12.72, 13.28],
	['o', 13.28, 13.38],
	['Cartilax.', 13.38, 14.02],
	['Ele', 14.5, 14.66],
	['é', 14.66, 14.76],
	['um', 14.76, 14.78],
	['suplemento', 14.78, 15.34],
	['em', 15.34, 15.42],
	['cápsula', 15.42, 15.9],
	['desenvolvido', 15.9, 16.56],
	['para', 16.56, 16.76],
	['o', 16.76, 16.88],
	['cuidado', 16.88, 17.18],
	['das', 17.18, 17.48],
	['articulações.', 17.48, 18.24],
	['Vem', 18.74, 18.92],
	['em', 18.92, 19.08],
	['pote', 19.08, 19.32],
	['com', 19.32, 19.5],
	['60', 19.5, 20.0],
	['cápsulas,', 20.0, 20.62],
	['o', 20.84, 20.94],
	['que', 20.94, 21.02],
	['dá', 21.02, 21.14],
	['um', 21.14, 21.44],
	['mês', 21.44, 21.66],
	['de', 21.66, 21.84],
	['uso', 21.84, 22.08],
	['tomando', 22.08, 22.48],
	['duas', 22.48, 22.86],
	['por', 22.86, 23.1],
	['dia.', 23.1, 23.34],
	['Você', 23.72, 23.92],
	['toma', 23.92, 24.16],
	['junto', 24.16, 24.48],
	['com', 24.48, 24.72],
	['o', 24.72, 24.78],
	['seu', 24.78, 24.88],
	['Vicron', 24.88, 25.2],
	['Gummy', 25.2, 25.52],
	['no', 25.52, 25.84],
	['mesmo', 25.84, 26.18],
	['momento', 26.18, 26.54],
	['do', 26.54, 26.76],
	['dia.', 26.76, 27.04],
	['E', 27.04, 27.48],
	['o', 27.48, 27.58],
	['melhor', 27.58, 27.84],
	['é', 27.84, 28.16],
	['que', 28.16, 28.28],
	['não', 28.28, 28.48],
	['é', 28.48, 28.62],
	['preciso', 28.62, 28.94],
	['mudar', 28.94, 29.26],
	['nada', 29.26, 29.7],
	['na', 29.7, 29.88],
	['sua', 29.88, 30.04],
	['rotina', 30.04, 30.46],
	['para', 30.46, 30.64],
	['incluir', 30.64, 31.08],
	['esse', 31.08, 31.2],
	['cuidado.', 31.2, 31.54],
	['Percebe', 32.02, 32.44],
	['como', 32.44, 32.64],
	['é', 32.64, 32.74],
	['um', 32.74, 32.76],
	['cuidado', 32.76, 32.98],
	['simples', 32.98, 33.58],
	['que', 33.58, 33.92],
	['cabe', 33.92, 34.22],
	['no', 34.22, 34.38],
	['seu', 34.38, 34.5],
	['dia?', 34.5, 34.76],
	['É', 35.2, 35.34],
	['justamente', 35.34, 35.84],
	['essa', 35.84, 36.24],
	['constância', 36.24, 36.84],
	['que', 37.0, 37.2],
	['torna', 37.2, 37.5],
	['o', 37.5, 37.54],
	['Cartilax', 37.54, 38.02],
	['uma', 38.02, 38.22],
	['opção', 38.22, 38.54],
	['tão', 38.54, 38.84],
	['interessante', 38.84, 39.4],
	['para', 39.4, 39.76],
	['quem', 39.76, 39.92],
	['deseja', 39.92, 40.3],
	['cuidar', 40.3, 40.76],
	['das', 40.76, 40.84],
	['articulações', 40.84, 41.44],
	['e', 41.62, 41.86],
	['manter', 41.86, 42.18],
	['o', 42.18, 42.32],
	['corpo', 42.32, 42.58],
	['em', 42.58, 42.7],
	['movimento.', 42.7, 42.98],
];

type Clip = {src: string; at: number; len: number; rate?: number; scale?: number};
const CLIPS: Clip[] = [
	{src: 'T2_1', at: 1.3, len: 2.3},
	{src: 'T2_2', at: 3.6, len: 2.6},
	{src: 'T2_3', at: 6.2, len: 4.1},
	{src: 'T2_4', at: 10.3, len: 4.1},
	{src: 'T2_5', at: 14.4, len: 2.0},
	{src: 'T2_6', at: 16.4, len: 2.2},
	{src: 'T2_7', at: 18.6, len: 4.9, scale: 1.06},
	{src: 'T2_8', at: 23.5, len: 3.7},
	{src: 'T2_9', at: 27.2, len: 4.6},
	{src: 'T2_10', at: 31.8, len: 5.5, rate: 0.9},
	{src: 'T2_11', at: 37.3, len: 5.9, rate: 0.85},
];

const TITLES: TitleSpec[] = [
	{at: 0.05, end: 1.3, l1: 'SABE O QUE É', l2: 'interessante?'},
	{at: 23.6, end: 27.15, l1: 'JUNTO COM O', l2: 'Vicron Gummy'},
	{at: 32.0, end: 43.2, l1: 'UM CUIDADO', l2: 'simples'},
];

// warm dark backdrop of the opening card (same as the original)
const Glow: React.FC = () => (
	<AbsoluteFill
		style={{
			background:
				'radial-gradient(ellipse 62% 40% at 50% 43%, #5A3412 0%, #3A210C 30%, #1C1007 62%, #0E0804 100%)',
		}}
	/>
);

// product name card ("CALCIFLAN / ARTICULAÇÕES E OSSOS" in the original)
const ProductTitle: React.FC<{at: number; end: number; name: string; sub: string}> = ({at, end, name, sub}) => {
	const frame = useCurrentFrame();
	const s = f(at);
	const e = f(end);
	const v = (st: number) =>
		Math.min(
			interpolate(frame, [st, st + 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
			interpolate(frame, [e - 5, e], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
		);
	const a = v(s);
	const b = v(s + 4);
	return (
		<div style={{position: 'absolute', top: 278, left: 0, right: 0, textAlign: 'center', fontFamily: SANS}}>
			<div
				style={{
					opacity: a,
					fontWeight: 900,
					fontSize: 112,
					lineHeight: 1.05,
					letterSpacing: 1,
					backgroundImage: GOLD_GRAD,
					WebkitBackgroundClip: 'text',
					backgroundClip: 'text',
					color: 'transparent',
					filter: `blur(${(1 - a) * 10}px) drop-shadow(0 3px 8px rgba(0,0,0,0.55))`,
				}}
			>
				{name}
			</div>
			<div
				style={{
					opacity: b,
					filter: `blur(${(1 - b) * 10}px)`,
					marginTop: 10,
					fontWeight: 800,
					fontSize: 58,
					letterSpacing: 2,
					color: '#fff',
					textShadow: '0 3px 12px rgba(0,0,0,0.55)',
				}}
			>
				{sub}
			</div>
		</div>
	);
};

export const TrechoT2: React.FC<{legenda: boolean}> = ({legenda}) => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Sequence durationInFrames={f(1.3)}>
				<Glow />
			</Sequence>
			{CLIPS.map((c, i) => (
				<Sequence key={i} from={f(c.at)} durationInFrames={f(c.at + c.len) - f(c.at)}>
					<OffthreadVideo
						src={staticFile(`troca/t2/${c.src}.mp4`)}
						playbackRate={c.rate ?? 1}
						muted
						style={{
							width: '100%',
							height: '100%',
							objectFit: 'cover',
							transform: c.scale ? `scale(${c.scale})` : undefined,
							transformOrigin: '50% 100%',
						}}
					/>
				</Sequence>
			))}
			{TITLES.map((t, i) => (
				<Title key={i} t={t} />
			))}
			<ProductTitle at={10.4} end={14.4} name="CARTILAX" sub="ARTICULAÇÕES E CARTILAGEM" />
			<BigCount at={19.45} end={23.45} from={1} to={60} countDur={0.6} label="CÁPSULAS" />
			{legenda ? <Captions words={WORDS} gold={['Vicron', 'Gummy', 'Cartilax', 'articulações']} /> : null}
			<Audio src={staticFile('troca/t2/mix_t2.mp3')} />
		</AbsoluteFill>
	);
};
