import React from 'react';
import {Packshot} from '../cera/Cera';
import {AdConfig, SplitAd, adDuration, clip, wordAt} from '../pacote/SplitAd';
import {BODY, HOOKS} from './words';

const at = wordAt(BODY);
const V = clip('terca');

const C: AdConfig = {
	dir: 'terca',
	hooks: HOOKS,
	body: BODY,
	bodyLead: 0.3,
	headline: ['TERÇA-FEIRA.', 'SEM DATA NENHUMA.'],
	headlineSize: 78,
	top: {src: 'aba1', rate: 0.62},
	expand: {src: 'aba2', rate: 1},
	shots: [
		{at: at('louça') - 0.05, tr: 'dissolve', el: V('louca', 0, 1)},
		{at: at('Antes,') - 0.08, tr: 'zoom', el: V('inte', 0, 1, [1.02, 1.12])},
		{at: at('Agora') - 0.05, tr: 'cut', el: V('gaveta', 0, 1, [1.05, 1.15])},
		{at: at('Ela') - 0.1, tr: 'dissolve', el: V('pega', 0.2, 1)},
		{at: at('Amolece') - 0.08, tr: 'dissolve', el: V('cera', 0, 1)},
		{at: at('Dois') - 0.1, tr: 'dissolve', el: V('lov', 0, 1.1, [1.1, 1.2])},
		{at: at('Sem') - 0.1, tr: 'zoom', el: V('calend', 0, 1, [1, 1.1])},
		{at: at('Ele') - 0.12, tr: 'dissolve', el: V('enche', 0, 1.35, [1.12, 1.02])},
		{at: at('E') - 0.12, tr: 'leak', el: V('cafe', 0, 1)},
		{at: at('É') - 0.12, tr: 'zoom', el: V('criado', 1.5, 1.2, [1, 1.08])},
		{at: at('de') - 0.06, tr: 'dissolve', el: V('mel1', 0, 0.95, [1, 1.06])},
		{at: at('passar.') - 0.02, tr: 'cut', el: V('mel2', 0, 0.8, [1.02, 1.1])},
		{at: at('A') - 0.12, tr: 'leak', el: (len) => <Packshot len={len} />},
		{at: at('Toca') - 0.12, tr: 'dissolve', el: V('final', 0, 1, [1, 1.08])},
	],
	packAt: at('A'),
	sfx: [
		{src: 'pacote/sfx/clack.mp3', at: at('Antes,') + 1.95, v: 0.4},
		{src: 'filho/sfx/agua.mp3', at: at('Ele') - 0.1, v: 0.2, len: 2.2},
	],
};

export const tercaDuration = (h: string) => adDuration(C, h);
export const TercaH143: React.FC = () => <SplitAd c={C} hook="H143" />;
export const TercaH144: React.FC = () => <SplitAd c={C} hook="H144" />;
export const TercaH145: React.FC = () => <SplitAd c={C} hook="H145" />;
