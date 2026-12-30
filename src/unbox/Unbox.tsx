import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {AdView, Arrow, F, K, Label, Still, Take, White, Y, adFrames, chime, finder, hit, label, pop, swish, type Ad, type Part} from '../ugc/kit';
import {SEG} from './words';

const D = 'unbox';
type Hook = 'H314' | 'H315' | 'H316';
const at = finder(SEG);

// scenes that already have a moving version; the others hold on the still
const LIVE: string[] = ['abrindo', 'abre', 'fecha', 'capsula', 'armario'];
const shot = (src: string, still: string, o: {from?: number; rate?: number; z0?: number; z1?: number; dur?: number; origin?: string} = {}) => () =>
	LIVE.includes(src) ? <Take dir={D} src={src} from={o.from ?? 0.2} rate={o.rate} zoom={o.z0 ?? 1} origin={o.origin} /> : <Still dir={D} src={still} z0={o.z0} z1={o.z1} dur={o.dur} origin={o.origin} />;

// real box on the kitchen table, offer and arrow down to the button
const Final: React.FC = () => {
	const offer = at('c2', 'amostra');
	return (
		<AbsoluteFill>
			<Still dir={D} src="mesa" z0={1} z1={1.05} dur={8} origin="60% 20%" />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.4) 100%)'}} />
			<Sequence from={F(offer)}>
				<Label top={1100} lines={[{t: 'AMOSTRA GRÁTIS', size: 100, ...Y}, {t: 'SÓ O FRETE', size: 84, ...K, delay: at('c2', 'só') - offer}]} />
				<Arrow top={1650} />
			</Sequence>
		</AbsoluteFill>
	);
};

const HOOK: Record<Hook, Part> = {
	H314: {seg: 'h314', lead: 0.03, tail: 0.25, origin: '46% 30%', cam: [[0, 1], [at('h314', 'Não') + 0.1, 1.16]], sfx: [hit(at('h314', 'milagre.'))]},
	H315: {
		seg: 'h315',
		captionTop: 1580,
		lead: 0.03,
		tail: 0.25,
		origin: '46% 30%',
		cam: [[0, 1.1]],
		over: [{at: 0, to: at('h315', 'de') - 0.03, el: shot('abrindo', 'abrindo', {from: 2.1, dur: 3, z1: 1.16, origin: '50% 45%'})}],
		sfx: [swish(at('h315', 'de') - 0.15)],
	},
	H316: {
		seg: 'h316',
		lead: 0.03,
		tail: 0.25,
		voiceOnly: true,
		over: [
			{at: 0, to: 99, el: shot('abre', 'palma', {from: 0.35, dur: 4.4, z1: 1.18, origin: '52% 50%'})},
			{at: 0, to: 99, el: label(130, [{t: 'AMOSTRA PRO JOELHO', size: 70, ...Y}, {t: 'QUE ESTALA', size: 104, ...K}], true)},
		],
		sfx: [pop(at('h316', 'dez'))],
	},
};
const name = (w: string) => at('s2', w);
const BODY: Part[] = [
	{
		seg: 's1',
		origin: '46% 30%',
		cam: [[0, 1.04]],
		over: [{at: at('s1', 'A') - 0.05, to: 99, el: shot('fecha', 'palma', {from: 1, dur: 2.2, z0: 1.02, z1: 1.12, origin: '50% 55%'})}],
		sfx: [swish(-0.1), swish(at('s1', 'A') - 0.15)],
	},
	{
		seg: 's2',
		origin: '58% 40%',
		cam: [[0, 1], [at('s2', 'É') - 0.05, 1.12]],
		over: [
			{
				at: name('colágeno'),
				to: at('s2', 'É') - 0.05,
				el: () => (
					<Label
						left={20}
						width={640}
						top={170}
						lines={[
							{t: 'COLÁGENO TIPO II', size: 58, ...Y},
							{t: 'COBRE', size: 58, ...White, delay: name('cobre') - name('colágeno')},
							{t: 'MAGNÉSIO', size: 58, ...White, delay: name('magnésio.') - name('colágeno')},
						]}
					/>
				),
			},
			{at: at('s2', 'Truque'), to: 99, el: label(1120, [{t: 'TRUQUE DA', size: 84, ...White}, {t: 'DOBRADIÇA', size: 104, ...Y}])},
		],
		sfx: [swish(-0.1), pop(name('colágeno')), pop(name('cobre')), pop(name('magnésio.')), hit(at('s2', 'Truque')), pop(at('s2', 'Truque'))],
	},
	{seg: 's3', voiceOnly: true, tail: 0.3, over: [{at: 0, to: 99, el: shot('capsula', 'capsula', {dur: 2.8, z1: 1.16, origin: '60% 60%'})}], sfx: [swish(-0.1)]},
	{seg: 's4', lead: 0.2, tail: 0.4, cam: [[0, 1], [at('s4', 'Quem') - 0.05, 1.14]], sfx: [hit(at('s4', 'verdade:'))]},
	{
		seg: 's5',
		cam: [[0, 1.02], [at('s5', 'e') - 0.05, 1.12]],
		over: [{at: at('s5', 'mostrar'), to: at('s5', 'mostrar') + 2, el: label(1300, [{t: 'QUEM MEXE EM REMÉDIO É O MÉDICO', size: 46, ...White}])}],
		sfx: [pop(at('s5', 'mostrar'))],
	},
	{
		seg: 's6',
		cam: [[0, 1.14], [at('s6', 'Porque') - 0.05, 1.02], [at('s6', 'não') - 0.05, 1.1]],
		over: [{at: at('s6', 'pomada') - 0.05, to: at('s6', 'não') - 0.05, el: shot('armario', 'armario', {dur: 2, z1: 1.2, origin: '42% 32%'})}],
		sfx: [swish(at('s6', 'pomada') - 0.15)],
	},
	{seg: 's6b', origin: '52% 42%', cam: [[0, 1.02], [at('s6b', 'a') - 0.05, 1.16]], sfx: [swish(-0.1)]},
	{seg: 'c1', cam: [[0, 1.02], [at('c1', 'e') - 0.05, 1.13]]},
	{seg: 'c2', voiceOnly: true, tail: 0.9, over: [{at: 0, to: 99, el: () => <Final />}], sfx: [swish(-0.1), pop(at('c2', 'amostra')), chime(at('c2', 'amostra')), pop(at('c2', 'só'))]},
];

const ad = (h: Hook): Ad => ({dir: D, seg: SEG, parts: [HOOK[h], ...BODY], music: 'footprints', musicVol: 0.18, wordByWord: true});
export const unboxDuration = (h: Hook) => adFrames(ad(h));
export const UnboxH314: React.FC = () => <AdView ad={ad('H314')} />;
export const UnboxH315: React.FC = () => <AdView ad={ad('H315')} />;
export const UnboxH316: React.FC = () => <AdView ad={ad('H316')} />;
