import React from 'react';
import {Img, staticFile} from 'remotion';
import type {HookId} from '../agulha/words';
import {Palm, Shot, StoryAd, at, storyDuration} from '../filho/Filho';
import {WORDS} from './words';

export const missaDuration = (h: HookId) => storyDuration(WORDS[h]);

export const Missa: React.FC<{hook: HookId}> = ({hook}) => {
	const ws = WORDS[hook];
	const A = (p: string) => at(ws, p) - 0.12;
	const cap = A('O Cartilax leva') + 0.02;
	const opening: Record<HookId, () => Shot[]> = {
		H1: () => [{at: 0, src: 'missa/i/terco'}, {at: A('Todo mundo'), src: 'missa/i/ultimo'}],
		H2: () => [{at: 0, src: 'missa/i/ultimo', rate: 0.9}],
		H3: () => [{at: 0, src: 'missa/i/ultimo'}, {at: A('ou só'), src: 'missa/i/terco'}],
	};
	const shots: Shot[] = [
		...opening[hook](),
		{at: A('Deus entende,'), src: 'missa/i/banco', origin: '50% 65%'},
		{at: A('Quem não'), src: 'missa/i/terco', from: 0.8, origin: '45% 35%'},
		{at: A('E foi embora'), src: 'missa/i/horta', origin: '45% 60%'},
		{at: A('Joelho é'), src: 'missa/i/portao', origin: '40% 50%'},
		{at: A('dobrou pouco,'), el: <Img src={staticFile('missa/portao.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: '30% 48%', transform: 'scale(1.75)'}} />},
		{at: cap, colour: true, el: <Palm land={at(ws, 'tipo dois,') - cap} />},
		{at: A('Uma cápsula'), src: 'missa/i/perna', rate: 0.85, colour: true, origin: '60% 60%'},
		{at: A('Sem prometer'), src: 'erros/i/knee', rate: 0.75, colour: true},
		{at: A('O Cartilax tá') - 0.23, src: 'missa/i/final', rate: 0.95, colour: true},
	];
	return (
		<StoryAd
			ws={ws}
			voice={`missa/${hook.toLowerCase()}.mp3`}
			music="filho/piano.mp3"
			title="EU NÃO AJOELHO MAIS NA IGREJA"
			capAt="O Cartilax leva"
			shots={shots}
			sfx={[
				['joelheira/rangido', 'Joelho é', 0.1, 1.7, 0.3],
				['filho/sfx/brilho', 'tipo dois,', 0.05, 1.2, 0.25],
			]}
		/>
	);
};
