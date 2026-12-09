import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {BigCount, Captions, f, Title, TitleSpec, W} from './style';

export const T3_DURATION = f(29.5);

// word timings from the new cloned voice (whisper)
const WORDS: W[] = [
	['Você', 0.0, 0.26],
	['deu', 0.26, 0.42],
	['um', 0.42, 0.54],
	['passo', 0.54, 0.72],
	['importante', 0.72, 1.48],
	['para', 1.48, 1.74],
	['cuidar', 1.74, 2.06],
	['da', 2.06, 2.18],
	['sua', 2.18, 2.32],
	['próstata,', 2.32, 2.86],
	['adquirindo', 3.1, 3.64],
	['o', 3.64, 3.82],
	['Vicron', 3.82, 4.12],
	['Gummy.', 4.12, 4.44],
	['Agora,', 4.82, 5.16],
	['você', 5.54, 5.68],
	['pode', 5.68, 5.88],
	['dar', 5.88, 6.08],
	['um', 6.08, 6.26],
	['outro', 6.26, 6.52],
	['passo', 6.52, 6.9],
	['na', 6.9, 7.08],
	['busca', 7.08, 7.38],
	['de', 7.38, 7.58],
	['articulações', 7.58, 8.16],
	['mais', 8.16, 8.56],
	['confortáveis.', 8.56, 9.26],
	['O', 9.78, 9.88],
	['Cartilax', 9.88, 10.52],
	['é', 10.52, 10.76],
	['pensado', 10.76, 11.14],
	['para', 11.14, 11.34],
	['homens', 11.34, 11.68],
	['acima', 11.68, 12.18],
	['dos', 12.18, 12.32],
	['50', 12.32, 12.62],
	['anos,', 12.62, 13.1],
	['pois', 13.5, 13.68],
	['é', 13.68, 13.8],
	['nessa', 13.8, 14.1],
	['fase', 14.1, 14.56],
	['que', 14.56, 14.72],
	['sentimos', 14.72, 15.12],
	['mais', 15.12, 15.56],
	['o', 15.56, 15.74],
	['peso', 15.74, 16.02],
	['dos', 16.02, 16.22],
	['anos', 16.22, 16.5],
	['nas', 16.5, 16.7],
	['juntas.', 16.7, 17.12],
	['É', 17.52, 17.66],
	['preciso', 17.66, 17.92],
	['manter', 17.92, 18.26],
	['o', 18.26, 18.42],
	['cuidado', 18.42, 18.7],
	['com', 18.7, 18.96],
	['o', 18.96, 19.1],
	['corpo', 19.1, 19.28],
	['em', 19.28, 19.5],
	['dia', 19.5, 19.8],
	['para', 19.8, 20.06],
	['seguir', 20.06, 20.34],
	['ativo.', 20.34, 20.86],
	['Por', 21.16, 21.36],
	['isso,', 21.36, 21.58],
	['se', 21.88, 21.98],
	['você', 21.98, 22.16],
	['também', 22.16, 22.68],
	['sente', 22.68, 22.98],
	['desconfortos', 22.98, 23.74],
	['nas', 23.74, 23.9],
	['articulações', 23.9, 24.68],
	['ou', 24.68, 25.04],
	['simplesmente', 25.04, 25.44],
	['deseja', 25.44, 26.04],
	['incluir', 26.04, 26.48],
	['esse', 26.48, 26.64],
	['cuidado', 26.64, 26.98],
	['na', 26.98, 27.18],
	['sua', 27.18, 27.38],
	['rotina,', 27.38, 27.82],
	['eu', 28.14, 28.24],
	['quero', 28.24, 28.42],
	['te', 28.42, 28.54],
	['fazer', 28.54, 28.78],
	['uma', 28.78, 28.98],
	['proposta.', 28.98, 29.52],
];

type Clip = {src: string; at: number; len: number; from?: number; rate?: number};
const CLIPS: Clip[] = [
	{src: 't3/T3_1', at: 0, len: 4.75},
	{src: 't3/T3_2', at: 4.75, len: 4.95},
	{src: 't3/T3_3', at: 9.7, len: 3.75},
	{src: 't2/T2_3', at: 13.45, len: 4.0, from: 0.5},
	{src: 't3/T3_4', at: 17.45, len: 3.75},
	{src: 't3/T3_5', at: 21.2, len: 3.8},
	{src: 't2/T2_4', at: 25.0, len: 4.5, rate: 0.65},
];

const TITLES: TitleSpec[] = [
	{at: 0.1, end: 4.7, l1: '1º PASSO', l2: 'Vicron Gummy ✓'},
	{at: 4.85, end: 9.65, l1: '2º PASSO', l2: 'suas articulações'},
	{at: 13.55, end: 17.4, l1: 'O PESO DOS ANOS', l2: 'nas juntas'},
	{at: 27.9, end: 29.5, l1: 'UMA PROPOSTA', l2: 'especial'},
];

export const TrechoT3: React.FC<{legenda: boolean}> = ({legenda}) => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{CLIPS.map((c, i) => (
				<Sequence key={i} from={f(c.at)} durationInFrames={f(c.at + c.len) - f(c.at)}>
					<OffthreadVideo
						src={staticFile(`troca/${c.src}.mp4`)}
						startFrom={f(c.from ?? 0)}
						playbackRate={c.rate ?? 1}
						muted
						style={{width: '100%', height: '100%', objectFit: 'cover'}}
					/>
				</Sequence>
			))}
			{TITLES.map((t, i) => (
				<Title key={i} t={t} />
			))}
			<BigCount at={9.8} end={13.4} from={1} to={50} countDur={0.6} prefix="+" label="ANOS" />
			{legenda ? <Captions words={WORDS} gold={['Vicron', 'Gummy', 'Cartilax', 'articulações']} /> : null}
			<Audio src={staticFile('troca/t3/mix_t3.mp3')} />
		</AbsoluteFill>
	);
};
