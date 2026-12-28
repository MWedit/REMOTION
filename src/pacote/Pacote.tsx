import React from 'react';
import {Packshot} from '../cera/Cera';
import {AdConfig, Limp, SplitAd, adDuration, clip, wordAt} from './SplitAd';
import {BODY, HOOKS} from './words';

const at = wordAt(BODY);
const V = clip('pacote');

const C: AdConfig = {
	dir: 'pacote',
	hooks: HOOKS,
	body: BODY,
	bodyLead: 0.31,
	headline: ['CHEGOU E', 'NINGUÉM SOUBE'],
	top: {src: 'pk1', rate: 0.95},
	expand: {src: 'pk2', rate: 0.85},
	shots: [
		{at: at('Abre') - 0.12, tr: 'cut', el: V('rasga', 0, 0.95, [1.05, 1.2])},
		{at: at('e'), tr: 'zoom', el: V('saindo', 0.3)},
		{at: at('É') - 0.15, tr: 'dissolve', el: V('criado', 0, 1, [1, 1.12])},
		{at: at('Você') - 0.12, tr: 'zoom', el: V('feijao', 0, 1, [1.15, 1.35])},
		{at: at('amolece') - 0.1, tr: 'dissolve', el: V('cera', 0, 0.9)},
		{at: at('e', 1) - 0.15, tr: 'dissolve', el: V('dedos', 0.2)},
		{at: at('É', 1) - 0.15, tr: 'zoom', el: (len) => <Limp len={len} />},
		{at: at('Na') - 0.1, tr: 'dissolve', el: V('enche', 0, 1, [1.12, 1.02])},
		{at: at('Guarda') - 0.15, tr: 'zoom', el: V('gaveta', 1.45, 1.7)},
		{at: at('A') - 0.15, tr: 'leak', el: (len) => <Packshot len={len} />},
		{at: at('Pede') - 0.12, tr: 'dissolve', el: V('final', 0, 1, [1, 1.08])},
	],
	packAt: at('A'),
	sfx: [
		{src: 'pacote/sfx/plastico.mp3', at: 0, v: 0.3, abs: true},
		{src: 'pacote/sfx/rasgo.mp3', at: at('Abre') - 0.12, v: 0.4},
		{src: 'pacote/sfx/plastico.mp3', at: at('e'), v: 0.22},
		{src: 'filho/sfx/agua.mp3', at: at('Na') - 0.1, v: 0.22, len: 3},
		{src: 'pacote/sfx/clack.mp3', at: at('pronto.') + 0.25, v: 0.4},
	],
};

export const pacoteDuration = (h: string) => adDuration(C, h);
export const PacoteH137: React.FC = () => <SplitAd c={C} hook="H137" />;
export const PacoteH138: React.FC = () => <SplitAd c={C} hook="H138" />;
export const PacoteH139: React.FC = () => <SplitAd c={C} hook="H139" />;
