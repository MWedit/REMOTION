import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {BoxCard, CtaLabel, INS_H, InsertPanel, SHIFT, blocks, insAmt} from '../agulha/Agulha';
import type {HookId} from '../agulha/words';
import {Clip, Palm, at, storyDuration} from '../filho/Filho';
import {WORDS} from './words';

const FPS = 30;
const F = (s: number) => Math.round(s * FPS);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const joelheiraDuration = (h: HookId) => storyDuration(WORDS[h]);

const GREEN = '#39e06b';
const STROKE = '0 0 16px rgba(0,0,0,0.75), 0 5px 0 rgba(0,0,0,0.55), 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000';

// thick caption, last word in green
const Cap: React.FC<{text: string}> = ({text}) => {
	const f = useCurrentFrame();
	const w = text.replace(/[.,:]$/g, '').split(' ');
	return (
		<div style={{fontFamily: 'AdMont', fontWeight: 900, fontSize: 88, lineHeight: 1.06, textAlign: 'center', padding: '0 60px', color: '#fff', textShadow: STROKE, transform: `scale(${interpolate(f, [0, 3], [0.88, 1], cl)})`}}>
			{w.slice(0, -1).join(' ')} <span style={{color: GREEN}}>{w[w.length - 1]}</span>
		</div>
	);
};

const Banner: React.FC<{lines: string[]; len: number; bg: string; fg: string; top: number}> = ({lines, len, bg, fg, top}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f + 5, fps: FPS, config: {damping: 17}});
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: interpolate(f, [len - 7, len], [1, 0], cl), transform: `scale(${0.86 + 0.14 * p})`}}>
			{lines.map((l) => (
				<div key={l} style={{background: bg, color: fg, fontFamily: 'AdMont', fontWeight: 900, fontSize: 78, lineHeight: 1.05, padding: '12px 28px', borderRadius: 12, marginTop: -3, whiteSpace: 'nowrap'}}>{l}</div>
			))}
		</div>
	);
};

// full-screen insert that slides in over the hands and leaves the same way, so the hands come back
const Over: React.FC<{len: number; last?: boolean; first?: boolean; children: React.ReactNode}> = ({len, last = true, first = true, children}) => {
	const f = useCurrentFrame();
	const ease = (x: number) => 1 - Math.pow(1 - x, 3);
	const inn = first ? interpolate(f, [0, 8], [100, 0], {...cl, easing: ease}) : 0;
	const out = last ? interpolate(f, [F(len) - 8, F(len)], [0, -100], {...cl, easing: (x) => x * x * x}) : 0;
	return (
		<AbsoluteFill style={{overflow: 'hidden', transform: `translateX(${inn + out}%)`, opacity: first ? 1 : interpolate(f, [0, 6], [0, 1], cl)}}>
			<AbsoluteFill style={{transform: `scale(${interpolate(f, [0, F(len)], [1.02, 1.09], cl)})`}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const Joelheira: React.FC<{hook: HookId}> = ({hook}) => {
	const t = useCurrentFrame() / FPS;
	const ws = WORDS[hook];
	const A = (p: string, e = false) => at(ws, p, e);
	const end = ws[ws.length - 1][2] + 1.3;
	const cta = A('O Cartilax tá') - 0.1;
	const e = insAmt({at: cta, len: end - cta + 1, el: null}, t);
	const palm = A('Colágeno') - 0.12;
	const doc = A('E joelho') - 0.1;
	const over = [
		{a: A('passa a') - 0.1, b: A('A joelheira') - 0.15, el: <Clip src="erros/i/knee" rate={0.95} />},
		{a: A('A joelheira') + 0.45, b: A('Por dentro,') - 0.05, el: <Clip src="erros/i/gaveta" from={0.3} rate={0.9} />},
		{a: A('cartilagem pede') - 0.1, b: A('nutriente.', true) + 0.1, el: <Img src={staticFile('joelheira/cartilagem.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'translate(3%, -3%) scale(1.4)'}} />},
		{a: palm, b: A('Uma cápsula') - 0.1, last: false, el: <Palm land={A('cobre,') - palm} />},
		{a: A('Uma cápsula') - 0.15, b: doc + 0.1, first: false, el: <Clip src="joelheira/i/pires" />},
	];
	const caps = blocks(ws);
	const sfx: [string, number, number, number][] = [
		...over.filter((o) => o.first !== false).map((o): [string, number, number, number] => ['erros/sfx/whoosh', o.a - 0.05, 0.6, 0.22]),
		['joelheira/rangido', hook === 'H3' ? 0.7 : 1.6, 1.7, 0.16],
		['joelheira/rangido', A('Dobra, estica, e'), 1.7, 0.24],
		['filho/sfx/brilho', A('cobre,') + 0.05, 1.2, 0.25],
		['erros/sfx/pop', doc, 0.4, 0.3],
	];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `translateY(${e * SHIFT}px)`}}>
				<OffthreadVideo src={staticFile('joelheira/i/maos_loop.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				{over.map((o, k) => (
					<Sequence key={k} from={F(o.a)} durationInFrames={F(o.b) - F(o.a)}>
						<Over len={o.b - o.a} first={o.first} last={o.last}>{o.el}</Over>
					</Sequence>
				))}
				<AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0) 58%, rgba(0,0,0,0.35) 88%)'}} />
			</AbsoluteFill>
			<Sequence from={F(cta - 0.12)}>
				<InsertPanel len={end - cta + 0.12} amt={e}><BoxCard /></InsertPanel>
			</Sequence>
			<Sequence from={F(A('com preço') - 0.25)}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: INS_H}}><CtaLabel c="C3" /></div>
			</Sequence>
			<Sequence durationInFrames={F(4)}><Banner lines={['JOELHEIRA, POMADA…', 'E VOLTA?']} len={F(4)} bg="#fff" fg="#111" top={190} /></Sequence>
			<Sequence from={F(doc)} durationInFrames={F(cta - 0.05) - F(doc)}><Banner lines={['QUENTE, INCHADO', 'OU TRAVADO?', 'MÉDICO PRIMEIRO.']} len={F(cta - 0.05) - F(doc)} bg="#d8232a" fg="#fff" top={190} /></Sequence>
			{caps.map((k, i) => {
				const stop = Math.min(i + 1 < caps.length ? caps[i + 1].a : k.b + 0.5, k.b + 0.4);
				return (
					<Sequence key={`c${i}`} from={F(k.a)} durationInFrames={Math.max(3, F(stop) - F(k.a))}>
						<div style={{position: 'absolute', left: 0, right: 0, top: 1370 + e * 200}}><Cap text={k.text} /></div>
					</Sequence>
				);
			})}
			<Audio src={staticFile(`joelheira/${hook.toLowerCase()}.mp3`)} />
			<Audio src={staticFile('joelheira/batida.mp3')} volume={(k) => interpolate(k, [0, 10, F(end) - 24, F(end)], [0.1, 0.16, 0.16, 0], cl)} />
			{sfx.map(([src, a, len, vol], i) => (
				<Sequence key={`s${i}`} from={F(a)} durationInFrames={F(len)}>
					<Audio src={staticFile(`${src}.mp3`)} volume={(k) => vol * interpolate(k, [0, 3, F(len) - 8, F(len)], [0, 1, 1, 0], cl)} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
