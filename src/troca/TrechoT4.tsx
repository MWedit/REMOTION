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
import {Captions, f, GOLD_GRAD, SANS, SERIF, Title, TitleSpec, W} from './style';

export const T4_DURATION = f(55.75);

// word timings from the new cloned voice (whisper)
const WORDS: W[] = [
	['Normalmente,', 0.0, 0.76],
	['o', 0.96, 1.04],
	['Cartilax', 1.04, 1.54],
	['é', 1.54, 1.72],
	['vendido', 1.72, 2.04],
	['por', 2.04, 2.22],
	['R$ 197', 2.22, 3.38],
	['o', 3.38, 3.88],
	['pote,', 3.88, 4.2],
	['mas', 4.58, 4.76],
	['como', 4.76, 4.94],
	['o', 4.94, 5.08],
	['seu', 5.08, 5.12],
	['pedido', 5.12, 5.5],
	['já', 5.5, 5.76],
	['está', 5.76, 5.98],
	['sendo', 5.98, 6.22],
	['separado', 6.22, 6.7],
	['pela', 6.7, 6.88],
	['nossa', 6.88, 7.16],
	['logística,', 7.16, 7.8],
	['nós', 8.06, 8.16],
	['conseguimos', 8.16, 8.64],
	['oferecer', 8.64, 9.14],
	['uma', 9.14, 9.32],
	['condição', 9.32, 9.74],
	['especial', 9.74, 10.46],
	['para', 10.46, 10.78],
	['que', 10.78, 10.92],
	['você', 10.92, 11.12],
	['aproveite', 11.12, 11.8],
	['e', 11.8, 12.06],
	['receba', 12.06, 12.4],
	['os', 12.4, 12.56],
	['dois', 12.56, 12.82],
	['produtos', 12.82, 13.3],
	['juntos.', 13.3, 13.68],
	['Olha', 14.22, 14.42],
	['só,', 14.42, 14.66],
	['você', 15.06, 15.2],
	['pode', 15.2, 15.42],
	['adquirir', 15.42, 15.92],
	['três', 15.92, 16.22],
	['potes', 16.22, 16.72],
	['de', 16.72, 16.8],
	['Cartilax', 16.8, 17.38],
	['por', 17.38, 17.68],
	['12', 17.68, 18.08],
	['parcelas', 18.08, 18.76],
	['de', 18.76, 18.92],
	['R$ 17,77', 18.92, 20.6],
	['ou,', 21.16, 22.08],
	['se', 22.24, 22.42],
	['preferir', 22.42, 22.82],
	['garantir', 22.82, 23.22],
	['o', 23.22, 23.32],
	['tratamento', 23.32, 23.68],
	['completo,', 23.68, 24.22],
	['pode', 24.66, 24.84],
	['levar', 24.84, 25.06],
	['cinco', 25.06, 25.58],
	['potes', 25.58, 26.12],
	['por', 26.12, 26.32],
	['apenas', 26.32, 26.6],
	['12', 26.6, 27.04],
	['parcelas', 27.04, 27.72],
	['de', 27.72, 27.88],
	['R$ 27,81.', 27.88, 29.58],
	['São', 30.52, 30.82],
	['menos', 30.82, 31.06],
	['de', 31.06, 31.28],
	['R$ 30', 31.28, 31.76],
	['a', 31.76, 32.26],
	['mais', 32.26, 32.6],
	['na', 32.6, 32.72],
	['sua', 32.72, 32.88],
	['parcela.', 32.88, 33.36],
	['É', 33.7, 33.8],
	['uma', 33.8, 33.9],
	['condição', 33.9, 34.36],
	['muito', 34.36, 34.8],
	['abaixo', 34.8, 35.26],
	['do', 35.26, 35.38],
	['valor', 35.38, 35.58],
	['normal.', 35.58, 35.9],
	['Quanto', 36.38, 36.58],
	['mais', 36.58, 36.88],
	['potes', 36.88, 37.32],
	['você', 37.32, 37.52],
	['leva,', 37.52, 37.84],
	['menor', 38.16, 38.5],
	['fica', 38.5, 38.76],
	['o', 38.76, 38.88],
	['valor', 38.88, 39.08],
	['de', 39.08, 39.28],
	['cada', 39.28, 39.56],
	['mês', 39.56, 39.82],
	['de', 39.82, 39.96],
	['uso.', 39.96, 40.24],
	['É', 40.6, 40.7],
	['por', 40.7, 40.86],
	['isso', 40.86, 41.1],
	['que', 41.1, 41.26],
	['os', 41.26, 41.38],
	['homens', 41.38, 41.62],
	['que', 41.62, 41.76],
	['adquirem', 41.76, 42.2],
	['o', 42.2, 42.28],
	['Vicron', 42.28, 42.6],
	['Gummy', 42.6, 42.94],
	['aproveitam', 42.94, 43.82],
	['e', 43.82, 44.04],
	['levam', 44.04, 44.36],
	['para', 44.36, 44.52],
	['casa', 44.52, 44.8],
	['também', 44.8, 45.26],
	['o', 45.26, 45.42],
	['Cartilax.', 45.42, 45.88],
	['E', 46.36, 46.48],
	['tem', 46.48, 46.62],
	['uma', 46.62, 46.78],
	['vantagem', 46.78, 47.3],
	['a', 47.3, 47.4],
	['mais.', 47.4, 47.64],
	['Não', 48.02, 48.22],
	['vai', 48.22, 48.48],
	['ser', 48.48, 48.66],
	['preciso', 48.66, 49.04],
	['esperar', 49.04, 49.34],
	['uma', 49.34, 49.6],
	['nova', 49.6, 49.88],
	['separação', 49.88, 50.58],
	['ou', 50.58, 50.82],
	['um', 50.82, 50.94],
	['novo', 50.94, 51.12],
	['envio.', 51.12, 51.5],
	['Nós', 51.72, 51.88],
	['vamos', 51.88, 52.12],
	['incluir', 52.12, 52.66],
	['o', 52.66, 52.7],
	['Cartilax', 52.7, 53.22],
	['no', 53.22, 53.42],
	['mesmo', 53.42, 53.8],
	['pacote', 53.8, 54.38],
	['do', 54.38, 54.5],
	['seu', 54.5, 54.66],
	['Vicron', 54.66, 55.08],
	['Gummy.', 55.08, 55.42],
];

type Clip = {src: string; at: number; len: number; rate?: number};
const CLIPS: Clip[] = [
	{src: 't4/T4_1', at: 0, len: 1.0},
	{src: 't4/T4_2', at: 1.0, len: 1.45},
	{src: 't4/T4_3', at: 2.45, len: 1.35},
	{src: 't4/T4_4', at: 3.8, len: 0.8},
	{src: 't4/T4_5', at: 4.6, len: 3.7},
	{src: 't4/T4_6', at: 8.3, len: 3.3},
	{src: 't4/T4_7', at: 11.6, len: 1.4},
	{src: 't4/T4_8', at: 13.0, len: 0.6},
	// 13.6 – 30.4 price cards (below)
	{src: 't2/T2_11', at: 30.4, len: 6.0, rate: 0.85},
	{src: 't2/T2_9', at: 36.4, len: 4.1},
	{src: 't4/T4_9', at: 40.5, len: 1.3},
	{src: 't4/T4_10', at: 41.8, len: 1.05},
	{src: 't4/T4_11', at: 42.85, len: 1.35},
	{src: 't4/T4_12', at: 44.2, len: 1.2},
	{src: 't4/T4_13', at: 45.4, len: 0.9},
	{src: 't4/T4_14', at: 46.3, len: 9.45},
];

const TITLES: TitleSpec[] = [
	{at: 0.1, end: 4.55, l1: 'NORMALMENTE', l2: 'R$ 197 o pote'},
	{at: 8.4, end: 13.55, l1: 'CONDIÇÃO', l2: 'especial'},
	{at: 30.5, end: 33.6, l1: 'MENOS DE R$ 30', l2: 'a mais na parcela'},
	{at: 33.67, end: 36.35, l1: 'MUITO ABAIXO', l2: 'do valor normal'},
	{at: 36.5, end: 40.45, l1: 'MAIS POTES', l2: 'menor valor por mês'},
	{at: 48.0, end: 51.6, l1: 'SEM ESPERAR', l2: 'um novo envio'},
	{at: 51.7, end: 55.75, l1: 'NO MESMO', l2: 'pacote'},
];

const fade = (frame: number, s: number, e: number, len = 6) =>
	Math.min(
		interpolate(frame, [s, s + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
		interpolate(frame, [e - len, e], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
	);

const Glow: React.FC = () => (
	<AbsoluteFill
		style={{
			background:
				'radial-gradient(ellipse 62% 40% at 50% 43%, #5A3412 0%, #3A210C 30%, #1C1007 62%, #0E0804 100%)',
		}}
	/>
);

// "3 FRASCOS para começar / 12x de R$ 17,77" card of the original
const PriceCard: React.FC<{
	img: string;
	at: number;
	end: number;
	l1: string;
	l2: string;
	tagAt: number;
	price: string;
}> = ({img, at, end, l1, l2, tagAt, price}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = f(at);
	const e = f(end);
	const o = fade(frame, s, e, 8);
	const sc = interpolate(frame, [s, e], [1, 1.05]);
	const t1 = fade(frame, s + 4, e, 5);
	const t2 = fade(frame, s + 9, e, 5);
	const pop = spring({frame: frame - f(tagAt), fps, config: {damping: 12, stiffness: 180}});
	const tagO = frame >= f(tagAt) ? Math.min(1, fade(frame, f(tagAt), e, 3)) : 0;
	return (
		<AbsoluteFill style={{opacity: o}}>
			<AbsoluteFill style={{transform: `scale(${sc})`}}>
				<Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
			<div style={{position: 'absolute', top: 1005, left: 0, right: 0, textAlign: 'center'}}>
				<div
					style={{
						opacity: t1,
						filter: `blur(${(1 - t1) * 10}px)`,
						fontFamily: SANS,
						fontWeight: 800,
						fontSize: 92,
						color: '#fff',
						textShadow: '0 3px 12px rgba(0,0,0,0.6)',
						lineHeight: 1.05,
					}}
				>
					{l1}
				</div>
				<div
					style={{
						opacity: t2,
						fontFamily: SERIF,
						fontStyle: 'italic',
						fontWeight: 800,
						fontSize: 70,
						lineHeight: 1.15,
						backgroundImage: GOLD_GRAD,
						WebkitBackgroundClip: 'text',
						backgroundClip: 'text',
						color: 'transparent',
						filter: `blur(${(1 - t2) * 10}px) drop-shadow(0 3px 8px rgba(0,0,0,0.55))`,
					}}
				>
					{l2}
				</div>
				<div style={{display: 'flex', justifyContent: 'center', marginTop: 18}}>
					<div
						style={{
							opacity: tagO,
							transform: `scale(${0.6 + 0.4 * pop})`,
							display: 'flex',
							alignItems: 'baseline',
							gap: 16,
							padding: '10px 30px 14px',
							borderRadius: 14,
							background: 'linear-gradient(180deg,#FFE7A8 0%,#F2C468 55%,#D9A04A 100%)',
							border: '4px solid #6E4513',
							boxShadow: '0 6px 18px rgba(0,0,0,0.5)',
							fontFamily: SANS,
							color: '#2A1606',
						}}
					>
						<span style={{fontWeight: 800, fontSize: 46}}>12x de</span>
						<span style={{fontWeight: 900, fontSize: 112, lineHeight: 1}}>{price}</span>
					</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

// "G4 NATURE + CALCIFLAN" gold tags of the original
const Tag: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div
		style={{
			padding: '6px 26px 10px',
			borderRadius: 12,
			background: 'linear-gradient(180deg,#FFE7A8 0%,#F2C468 55%,#D9A04A 100%)',
			border: '4px solid #6E4513',
			boxShadow: '0 5px 14px rgba(0,0,0,0.45)',
			fontFamily: SANS,
			fontWeight: 800,
			fontSize: 58,
			color: '#2A1606',
			letterSpacing: 1,
		}}
	>
		{children}
	</div>
);

const Combo: React.FC<{at: number; end: number}> = ({at, end}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = f(at);
	const e = f(end);
	const o = fade(frame, s, e, 4);
	const p = (d: number) => spring({frame: frame - s - d, fps, config: {damping: 14, stiffness: 170}});
	return (
		<div
			style={{
				position: 'absolute',
				top: 300,
				left: 0,
				right: 0,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 6,
				opacity: o,
			}}
		>
			<div style={{transform: `scale(${p(0)})`}}>
				<Tag>VICRON GUMMY</Tag>
			</div>
			<div
				style={{
					transform: `scale(${p(3)})`,
					fontFamily: SANS,
					fontWeight: 900,
					fontSize: 80,
					color: '#fff',
					lineHeight: 1,
					textShadow: '0 3px 10px rgba(0,0,0,0.6)',
				}}
			>
				+
			</div>
			<div style={{transform: `scale(${p(6)})`}}>
				<Tag>CARTILAX</Tag>
			</div>
		</div>
	);
};

export const TrechoT4: React.FC<{legenda: boolean}> = ({legenda}) => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{CLIPS.map((c, i) => (
				<Sequence key={i} from={f(c.at)} durationInFrames={f(c.at + c.len) - f(c.at)}>
					<OffthreadVideo
						src={staticFile(`troca/${c.src}.mp4`)}
						playbackRate={c.rate ?? 1}
						muted
						style={{width: '100%', height: '100%', objectFit: 'cover'}}
					/>
				</Sequence>
			))}
			<Sequence from={f(13.6)} durationInFrames={f(30.4) - f(13.6)}>
				<Glow />
			</Sequence>
			<PriceCard img="troca/t4/pack3.png" at={14.9} end={21.35} l1="3 POTES" l2="para começar" tagAt={17.47} price="R$ 17,77" />
			<PriceCard img="troca/t4/pack5.png" at={21.15} end={30.4} l1="5 POTES" l2="tratamento completo" tagAt={26.67} price="R$ 27,81" />
			{TITLES.map((t, i) => (
				<Title key={i} t={t} />
			))}
			<Combo at={40.57} end={46.3} />
			{legenda ? <Captions words={WORDS} gold={['Vicron', 'Gummy', 'Cartilax', 'Cartilax.', 'R$ 197', 'R$ 17,77', 'R$ 27,81', 'R$ 30']} /> : null}
			<Audio src={staticFile('troca/t4/mix_t4.mp3')} />
		</AbsoluteFill>
	);
};
