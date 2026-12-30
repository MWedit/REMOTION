import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {AdView, Arrow, F, FPS, K, Label, Still, Take, Y, adFrames, chime, clamp, finder, hit, label, pop, swish, type Ad, type Part} from '../ugc/kit';
import {SEG} from './words';

const D = 'bengala';
type Hook = 'H269' | 'H270' | 'H271';
const at = finder(SEG);

// scenes that already have a moving version; the others hold on the still
const LIVE: string[] = ['maos', 'parede', 'retrato', 'ladeira'];
const shot = (src: string, o: {from?: number; rate?: number; z0?: number; z1?: number; dur?: number; origin?: string} = {}) => () =>
	LIVE.includes(src) ? <Take dir={D} src={src} from={o.from ?? 0.2} rate={o.rate} zoom={o.z0 ?? 1} origin={o.origin} /> : <Still dir={D} src={src} z0={o.z0} z1={o.z1} dur={o.dur} origin={o.origin} />;

// the two ages, one landing after the other
const Ages: React.FC<{second: number; cut: number}> = ({second, cut}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f - F(second), fps: FPS, config: {damping: 14}, durationInFrames: 12});
	const n: React.CSSProperties = {fontFamily: 'CeraMont', fontWeight: 900, fontSize: 190, lineHeight: 1, borderRadius: 24, padding: '22px 44px', boxShadow: '0 10px 26px rgba(0,0,0,0.45)'};
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: f < F(cut) ? 150 : 1130, display: 'flex', justifyContent: 'center', gap: 34}}>
			<div style={{...n, background: '#111', color: '#fff'}}>63</div>
			<div style={{...n, background: '#ffd21f', color: '#111', opacity: Math.min(1, p * 2), transform: `scale(${0.7 + 0.3 * p})`}}>61</div>
		</div>
	);
};

// stand-in for the screen recording of the quiz: one answer, then the sample page with the button
const Quiz: React.FC = () => {
	const f = useCurrentFrame();
	const slide = interpolate(f, [F(1.15), F(1.5)], [0, -1080], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const pick = f >= F(0.75);
	const offer = at('s7', 'amostra');
	const btn = 1 + 0.025 * Math.sin((f / FPS) * Math.PI * 3);
	const ink: React.CSSProperties = {fontFamily: 'CeraMont', color: '#14204a'};
	return (
		<AbsoluteFill style={{background: '#f2f4fa', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: slide, top: 0, width: 2160, height: 1920}}>
				<div style={{position: 'absolute', left: 60, width: 960, top: 230}}>
					<div style={{height: 22, borderRadius: 11, background: '#d5daea'}}>
						<div style={{width: '70%', height: 22, borderRadius: 11, background: '#1d2f7a'}} />
					</div>
					<div style={{...ink, fontWeight: 900, fontSize: 76, lineHeight: 1.08, marginTop: 60}}>Quando o seu joelho mais incomoda?</div>
					{['Ao levantar', 'Na escada ou ladeira', 'Depois de caminhar', 'No fim do dia'].map((t, k) => (
						<div key={t} style={{...ink, marginTop: 28, padding: '44px 48px', borderRadius: 26, fontWeight: 700, fontSize: 52, background: pick && k === 1 ? '#1d2f7a' : '#fff', color: pick && k === 1 ? '#fff' : '#14204a'}}>{t}</div>
					))}
				</div>
				<Img src={staticFile('agulha/box.png')} style={{position: 'absolute', left: 1620, top: 130, height: 720, transform: 'translateX(-50%)', filter: 'drop-shadow(0 24px 26px rgba(0,0,0,0.3))'}} />
				<div style={{position: 'absolute', left: 1160, width: 920, top: 1215, background: '#1fae4b', color: '#fff', borderRadius: 28, padding: '46px 0', textAlign: 'center', fontFamily: 'CeraMont', fontWeight: 900, fontSize: 54, transform: `scale(${btn})`, boxShadow: '0 14px 30px rgba(31,174,75,0.4)'}}>PEDIR MINHA AMOSTRA</div>
			</div>
			<Sequence from={F(offer)}>
				<Label
					top={885}
					lines={[
						{t: 'AMOSTRA GRÁTIS', size: 92, ...Y},
						{t: 'VOCÊ PAGA SÓ O FRETE', size: 62, ...K, delay: at('s7', 'conta') - offer},
					]}
				/>
			</Sequence>
			<Sequence from={F(1.5)}>
				<Arrow top={1650} />
			</Sequence>
		</AbsoluteFill>
	);
};

const HOOK: Record<Hook, Part[]> = {
	H269: [
		{
			seg: 'h269',
			lead: 0.03,
			tail: 0.3,
			origin: '46% 24%',
			cam: [[0, 1.15]],
			over: [
				{at: 0, to: at('h269', 'Eu') - 0.05, el: shot('maos', {dur: 3.8, origin: '45% 45%'})},
				{at: 0, to: 99, el: () => <Ages second={at('h269', '61.')} cut={at('h269', 'Eu') - 0.02} />},
			],
			sfx: [swish(at('h269', 'Eu') - 0.15), hit(at('h269', '61.')), pop(at('h269', '61.'))],
		},
	],
	H270: [
		{
			seg: 'h270',
			lead: 0.03,
			tail: 0.3,
			origin: '46% 24%',
			cam: [[0, 1.12]],
			over: [
				{at: 0, to: at('h270', 'pra') - 0.05, el: shot('parede', {dur: 3, z1: 1.2, origin: '52% 45%'})},
				{at: 0, to: at('h270', 'pra') - 0.05, el: label(150, [{t: 'NÃO ESPERA', size: 104, ...Y}, {t: 'A BENGALA', size: 104, ...K}], true)},
				{at: at('h270', 'pra') - 0.05, to: 99, el: label(1150, [{t: 'NÃO ESPERA', size: 104, ...Y}, {t: 'A BENGALA', size: 104, ...K}], true)},
			],
			sfx: [swish(at('h270', 'pra') - 0.15)],
		},
	],
	H271: [
		{
			seg: 'h271',
			lead: 0.03,
			tail: 0.3,
			origin: '46% 26%',
			cam: [[0, 1], [at('h271', 'É') + 0.2, 1.15]],
			over: [{at: at('h271', 'lembrete.'), to: 99, el: label(1230, [{t: 'LEMBRETE', size: 130, ...Y}])}],
			sfx: [hit(at('h271', 'lembrete.')), pop(at('h271', 'lembrete.'))],
		},
	],
};
const BODY: Part[] = [
	{
		seg: 's1',
		origin: '46% 24%',
		cam: [[0, 1], [at('s1', 'e', 0) - 0.05, 1.14]],
		over: [
			{at: at('s1', 'da') - 0.05, to: at('s1', 'e', 0), el: shot('retrato', {dur: 1.4, z1: 1.12, origin: '52% 38%'})},
			{at: at('s1', 'joelho') - 0.1, to: at('s1', 'joelho') + 2.1, el: () => <Still dir={D} src="foto" z0={1.02} z1={1.16} dur={2.2} origin="50% 35%" />},
		],
		sfx: [swish(at('s1', 'da') - 0.1), {src: 'sfx_heitor/film_burn_02.mp3', at: at('s1', 'joelho') - 0.02, pk: 0.18, v: 0.3, len: 1}],
	},
	{
		seg: 's2',
		origin: '46% 24%',
		cam: [[0, 1.14], [at('s2', 'eu') - 0.05, 1], [at('s2', 'mesmo') - 0.05, 1.18]],
		over: [
			{at: at('s2', 'subindo') - 0.1, to: at('s2', 'casa,') + 0.55, el: shot('ladeira', {dur: 2.4, z1: 1.18, origin: '45% 70%'})},
			{at: at('s2', 'mesmo'), to: 99, el: label(1230, [{t: 'O MESMO JOELHO', size: 96, ...Y}])},
		],
		sfx: [swish(at('s2', 'subindo') - 0.2), hit(at('s2', 'mesmo')), pop(at('s2', 'mesmo'))],
	},
	{
		seg: 's3',
		origin: '46% 26%',
		cam: [[0, 1.02], [at('s3', 'e') - 0.05, 1.15], [at('s3', 'e', 1) - 0.05, 1.03]],
		over: [{at: at('s3', 'agora,'), to: 99, el: () => <Label top={1180} lines={[{t: 'AGORA,', size: 100, ...Y}, {t: 'SEM ESPERAR', size: 100, ...K, delay: at('s3', 'sem', 1) - at('s3', 'agora,')}]} />}],
		sfx: [swish(-0.1), hit(at('s3', 'agora,')), pop(at('s3', 'sem', 1))],
	},
	{seg: 's4', origin: '40% 74%', captionTop: 1510, cam: [[0, 1], [at('s4', 'que') - 0.06, 1.1], [at('s4', 'tudo') - 0.06, 1.2]], sfx: [swish(-0.1)]},
	{
		seg: 's5',
		origin: '46% 26%',
		cam: [[0, 1], [at('s5', 'mas') - 0.05, 1.13]],
		over: [{at: 0, to: at('s5', 'não') - 0.05, el: shot('parede', {from: 0.4, dur: 2.3, z0: 1.12, z1: 1.24, origin: '60% 50%'})}],
		sfx: [swish(-0.1), swish(at('s5', 'não') - 0.15)],
	},
	{seg: 's6', origin: '46% 26%', cam: [[0, 1.13], [at('s6', 'o') - 0.05, 1.02]]},
	{
		seg: 's7',
		voiceOnly: true,
		tail: 1,
		over: [{at: 0, to: 99, el: () => <Quiz />}],
		sfx: [swish(-0.1), {src: 'sfx_heitor/click_whoosh.mp3', at: 0.95, pk: 1.48, v: 0.12, len: 2}, pop(at('s7', 'amostra')), chime(at('s7', 'amostra')), pop(at('s7', 'conta'))],
	},
];

const ad = (h: Hook): Ad => ({dir: D, seg: SEG, parts: [...HOOK[h], ...BODY], music: 'sharon_mansur_piano_tales', musicVol: 0.2});
export const bengalaDuration = (h: Hook) => adFrames(ad(h));
export const BengalaH269: React.FC = () => <AdView ad={ad('H269')} />;
export const BengalaH270: React.FC = () => <AdView ad={ad('H270')} />;
export const BengalaH271: React.FC = () => <AdView ad={ad('H271')} />;
