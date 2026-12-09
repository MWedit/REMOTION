import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {BigCount, Captions, f, Title, TitleSpec, W} from './style';

export const T1_DURATION = f(20.1);

// word timings from the new cloned voice (whisper)
const WORDS: W[] = [
	['Primeiro,', 0.0, 0.52], ['o', 0.78, 0.82], ['modo', 0.82, 1.12], ['de', 1.12, 1.32], ['uso.', 1.32, 1.58],
	['O', 2.12, 2.24], ['melhor', 2.24, 2.44], ['horário', 2.44, 2.88], ['para', 2.88, 3.06], ['tomar', 3.06, 3.32],
	['o', 3.32, 3.46], ['Vicron', 3.46, 3.76], ['Gummy', 3.76, 4.12], ['é', 4.12, 4.32], ['de', 4.32, 4.44],
	['manhã,', 4.44, 4.82], ['com', 4.98, 5.12], ['um', 5.12, 5.26], ['copo', 5.26, 5.58], ['de', 5.58, 5.68],
	['água.', 5.68, 5.94], ['Você', 6.38, 6.52], ['vai', 6.52, 6.66], ['mastigar', 6.66, 7.16], ['duas', 7.16, 7.46],
	['gomas', 7.46, 7.96], ['e', 7.96, 8.26], ['esperar', 8.26, 8.56], ['alguns', 8.56, 8.96],
	['segundinhos,', 8.96, 9.64], ['sentindo', 9.84, 10.36], ['o', 10.36, 10.5], ['sabor', 10.5, 10.84],
	['de', 10.84, 11.02], ['mirtilo.', 11.02, 11.5], ['Depois,', 11.84, 12.14], ['é', 12.5, 12.62], ['só', 12.62, 12.92],
	['beber', 12.92, 13.12], ['um', 13.12, 13.32], ['gole', 13.32, 13.54], ['de', 13.54, 13.68], ['água', 13.68, 13.88],
	['em', 13.88, 13.98], ['seguida.', 13.98, 14.38], ['Tomando', 14.76, 15.04], ['dessa', 15.04, 15.24],
	['maneira,', 15.24, 15.68], ['fica', 15.9, 16.08], ['muito', 16.08, 16.56], ['mais', 16.56, 16.78],
	['fácil', 16.78, 17.16], ['manter', 17.16, 17.46], ['o', 17.46, 17.62], ['hábito,', 17.62, 18.0],
	['além', 18.22, 18.4], ['de', 18.4, 18.56], ['não', 18.56, 18.66], ['esquecer', 18.66, 19.12],
	['nenhum', 19.12, 19.42], ['dia.', 19.42, 19.76],
];

type Clip = {src: string; at: number; len: number; from?: number};
const CLIPS: Clip[] = [
	{src: 'T1_1', at: 0, len: 2.05},
	{src: 'T1_2', at: 2.05, len: 4.2},
	{src: 'T1_3', at: 6.25, len: 1.95},
	{src: 'T1_4', at: 8.2, len: 3.55},
	{src: 'T1_5', at: 11.75, len: 2.85},
	{src: 'T1_6', at: 14.6, len: 2.6},
	{src: 'T1_7', at: 17.2, len: 2.9},
];

const TITLES: TitleSpec[] = [
	{at: 0.1, end: 1.9, l1: 'MODO DE USO', step: 1},
	{at: 2.2, end: 4.3, l1: 'MODO DE USO', l2: 'Vicron Gummy'},
	{at: 4.4, end: 6.2, l1: 'DE MANHÃ,', l2: 'com um copo de água'},
	{at: 8.3, end: 9.75, l1: 'ALGUNS', l2: 'segundinhos'},
	{at: 9.85, end: 11.7, l1: 'SABOR DE', l2: 'mirtilo'},
	{at: 11.85, end: 14.55, l1: 'DEPOIS,', l2: 'um gole de água'},
	{at: 17.3, end: 20.1, l1: 'MAIS FÁCIL', l2: 'manter o hábito'},
];

export const TrechoT1: React.FC<{legenda: boolean}> = ({legenda}) => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{CLIPS.map((c, i) => (
				<Sequence key={i} from={f(c.at)} durationInFrames={f(c.at + c.len) - f(c.at)}>
					<OffthreadVideo
						src={staticFile(`troca/t1/${c.src}.mp4`)}
						startFrom={f(c.from ?? 0)}
						muted
						style={{width: '100%', height: '100%', objectFit: 'cover'}}
					/>
				</Sequence>
			))}
			{TITLES.map((t, i) => (
				<Title key={i} t={t} />
			))}
			<BigCount at={7.05} end={8.2} from={1} to={2} label="GOMAS" />
			{legenda ? <Captions words={WORDS} gold={['Vicron', 'Gummy']} /> : null}
			<Audio src={staticFile('troca/t1/mix_t1.mp3')} />
		</AbsoluteFill>
	);
};
