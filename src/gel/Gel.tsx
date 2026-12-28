import React from 'react';
import {Packshot} from '../cera/Cera';
import {AdConfig, Limp, SplitAd, adDuration, clip, wordAt} from '../pacote/SplitAd';
import {BODY, HOOKS} from './words';

const at = wordAt(BODY);
const V = clip('gel');

const C: AdConfig = {
	dir: 'gel',
	hooks: HOOKS,
	body: BODY,
	bodyLead: 0.28,
	headline: ['ARDER NÃO É', 'FUNCIONAR'],
	top: {src: 'pim1', rate: 0.9},
	expand: {src: 'pim2', rate: 0.85},
	shots: [
		{at: at('ele') - 0.05, tr: 'zoom', el: V('pim3', 0, 0.95, [1.05, 1.3])},
		{at: at('a', 2) - 0.1, tr: 'dissolve', el: V('chuveiro', 0, 1, [1, 1.08])},
		{at: at('Do') - 0.0, tr: 'leak', el: V('mel1', 0, 0.95, [1, 1.06])},
		{at: at('de') - 0.05, tr: 'cut', el: V('mel2', 0, 0.98, [1.02, 1.1])},
		{at: at('Essa') - 0.08, tr: 'dissolve', el: V('cera', 0, 1)},
		{at: at('desliza') - 0.1, tr: 'dissolve', el: V('dedos', 0, 0.95)},
		{at: at('Não') - 0.1, tr: 'zoom', el: V('chuveiro', 2.2, 1, [1.35, 1.5])},
		{at: at('e', 2) - 0.05, tr: 'zoom', el: V('para', 0, 1, [1.02, 1.08])},
		{at: at('Tem') - 0.1, tr: 'dissolve', el: V('dedos', 1.7, 0.95, [1.2, 1.35])},
		{at: at('Porque') - 0.15, tr: 'zoom', el: V('enche', 0, 1.3, [1.12, 1.02])},
		{at: at('Ardência') - 0.1, tr: 'dissolve', el: (len) => <Limp len={len} />},
		{at: at('É') - 0.12, tr: 'zoom', el: V('mao2', 1.5, 1, [1, 1.05])},
		{at: at('Testa') - 0.12, tr: 'dissolve', el: V('braco', 0, 1)},
		{at: at('A') - 0.12, tr: 'leak', el: (len) => <Packshot len={len} />},
		{at: at('Troca') - 0.15, tr: 'dissolve', el: V('final', 0, 1, [1, 1.08])},
	],
	packAt: at('A'),
	sfx: [
		{src: 'gel/fritura.mp3', at: 0, v: 0.16, len: 4, abs: true},
		{src: 'filho/sfx/agua.mp3', at: at('a', 2) - 0.1, v: 0.2, len: 1.6},
		{src: 'filho/sfx/agua.mp3', at: at('Porque') - 0.1, v: 0.2, len: 2.3},
	],
};

export const gelDuration = (h: string) => adDuration(C, h);
export const GelH140: React.FC = () => <SplitAd c={C} hook="H140" />;
export const GelH141: React.FC = () => <SplitAd c={C} hook="H141" />;
export const GelH142: React.FC = () => <SplitAd c={C} hook="H142" />;
