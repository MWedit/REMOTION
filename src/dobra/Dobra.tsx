import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {CtaLabel} from '../agulha/Agulha';
import type {HookId} from '../agulha/words';
import {WORDS} from './words';

const FPS = 30;
const F = (s: number) => Math.round(s * FPS);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type AdId = 'poltrona' | 'equipe';
type Look = {src: string; from?: number; at?: number; dark?: boolean};
// a spoken line: its audio file, length used, and the pictures that play over it
type Line = {id: string; len: number; looks: Look[]};
// seconds the voice in the generated clip runs behind the recorded line (measured by cross-correlation)
export const LAG: Record<string, number> = {p1: 0.95, p2: 1.67, p5: 1.46, p7: 0.58, e4: 1.21, e5: 0.72, e7: 0.58};
const lip = (id: string, extra: Partial<Look> = {}): Look[] => [{src: id, from: LAG[id] ?? 0, ...extra}];

const HOOKS: Record<AdId, Record<HookId, Line>> = {
	poltrona: {
		H1: {id: 'ph1', len: 4.05, looks: [{src: 'zanga', from: 1}, {src: 'sonsa', from: 0.5, at: 2.1}]},
		H2: {id: 'ph2', len: 3.05, looks: [{src: 'sonsa', from: 0.5}, {src: 'zanga', at: 1.55}]},
		H3: {id: 'ph3', len: 3.8, looks: [{src: 'zanga', from: 1}, {src: 'sonsa', from: 0.5, at: 1.45}]},
	},
	equipe: {
		H1: {id: 'eh1', len: 4.1, looks: [{src: 'chega', from: 0.5}, {src: 'cobre', from: 1.4, at: 1.6}, {src: 'magnesio', at: 2.95}]},
		H2: {id: 'eh2', len: 4.5, looks: [{src: 'zanga', from: 1}, {src: 'cobre', from: 1.4, at: 1.35}, {src: 'magnesio', at: 2.2}, {src: 'chega', from: 0.5, at: 3.2}]},
		H3: {id: 'eh3', len: 3.6, looks: [{src: 'zanga', from: 1}, {src: 'chega', from: 0.5, at: 1.6}, {src: 'cobre', from: 1.4, at: 2.6}]},
	},
};
const BODY: Record<AdId, Line[]> = {
	poltrona: [
		{id: 'p1', len: 3.95, looks: lip('p1')},
		{id: 'p2', len: 3.2, looks: lip('p2')},
		{id: 'p3', len: 3.35, looks: lip('p3')},
		{id: 'p4', len: 3.15, looks: lip('p4')},
		{id: 'p5', len: 3.45, looks: lip('p5')},
		{id: 'p6', len: 3.0, looks: lip('p6')},
		{id: 'p7', len: 7.7, looks: [...lip('p7'), {src: 'cobre', from: 1.4, at: 0.72}, {src: 'magnesio', at: 1.35}, ...lip('p7', {from: LAG.p7 + 2.25, at: 2.25}), {src: 'dobra', from: 0.9, at: 5.3}]},
		{id: 'p8', len: 3.45, looks: lip('p8')},
	],
	equipe: [
		{id: 'e1', len: 3.1, looks: lip('e1')},
		{id: 'e2', len: 4.3, looks: lip('e2')},
		{id: 'e3', len: 3.4, looks: lip('e3')},
		{id: 'e4', len: 3.7, looks: lip('e4')},
		{id: 'e5', len: 2.2, looks: lip('e5')},
		{id: 'e6', len: 6.6, looks: [...lip('e6'), {src: 'dobra', from: 0.9, at: 4.2}]},
		{id: 'e7', len: 4.4, looks: lip('e7')},
	],
};
const END: Record<AdId, {id: string; label: string; len: number}> = {
	poltrona: {id: 'p9', label: 'Toca', len: 8.1},
	equipe: {id: 'e8', label: 'Contrata', len: 10.9},
};
const TITLE: Record<AdId, string[]> = {
	poltrona: ['A POLTRONA TÁ', 'ENGANANDO', 'SEU JOELHO'],
	equipe: ['CHAMARAM A EQUIPE', 'PRO SEU JOELHO'],
};
// entrance of the collagen: the music opens up there
const LIFT: Record<AdId, string> = {poltrona: 'p5', equipe: 'e2'};

const lines = (ad: AdId, h: HookId) => {
	let t = 0;
	return [HOOKS[ad][h], ...BODY[ad]].map((l) => {
		const a = t;
		t += l.len;
		return {...l, a};
	});
};
const endAt = (ad: AdId, h: HookId) => lines(ad, h).reduce((s, l) => s + l.len, 0);
export const dobraDuration = (ad: AdId, h: HookId) => F(endAt(ad, h) + END[ad].len);

const Shot: React.FC<{l: Look; len: number; push: boolean}> = ({l, len, push}) => {
	const f = useCurrentFrame();
	const inn = push ? interpolate(f, [0, 6], [1.14, 1], {...cl, easing: (x) => 1 - Math.pow(1 - x, 3)}) : 1;
	return (
		<AbsoluteFill style={{transform: `scale(${inn * interpolate(f, [0, F(len)], [1, 1.05])})`}}>
			<OffthreadVideo src={staticFile(`dobra/i/${l.src}.mp4`)} muted startFrom={F(l.from ?? 0)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		</AbsoluteFill>
	);
};

const Word: React.FC<{text: string; colour: string}> = ({text, colour}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f + 2, fps: FPS, config: {damping: 13, stiffness: 260}});
	return (
		<div style={{fontFamily: 'AdMont', fontWeight: 900, fontSize: 118, textAlign: 'center', color: colour, lineHeight: 1, transform: `scale(${0.7 + 0.3 * p})`, textShadow: '0 0 20px rgba(0,0,0,0.8), 0 7px 0 rgba(0,0,0,0.6), 4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000'}}>
			{text.replace(/[.,:]+$/g, '').toUpperCase()}
		</div>
	);
};
const COLOUR: Record<string, string> = {p1: '#ff9ab0', p3: '#ff9ab0', p8: '#ff9ab0', p2: '#ffb45e', p4: '#ffb45e', p6: '#ffb45e', e1: '#ffb45e', e5: '#ffb45e', p5: '#9fdcff', p7: '#9fdcff', e2: '#9fdcff', e6: '#9fdcff', e3: '#ff9c4a', e4: '#a9f0b4', e7: '#a9f0b4'};

const Title: React.FC<{rows: string[]}> = ({rows}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f + 5, fps: FPS, config: {damping: 14}});
	return (
		<div style={{position: 'absolute', left: 30, right: 30, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: interpolate(f, [F(3.75), F(4)], [1, 0], cl), transform: `scale(${0.85 + 0.15 * p})`}}>
			{rows.map((l) => (
				<div key={l} style={{background: '#ffd21f', color: '#111', fontFamily: 'AdMont', fontWeight: 900, fontSize: 78, lineHeight: 1.04, padding: '10px 28px', marginTop: -3, borderRadius: 12, whiteSpace: 'nowrap'}}>{l}</div>
			))}
		</div>
	);
};

// whole real box with one capsule in front
const Pack: React.FC<{label: number}> = ({label}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f, fps: FPS, config: {damping: 14}});
	const c = spring({frame: f - 12, fps: FPS, config: {damping: 9, stiffness: 130}});
	return (
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%, #3f8cc9 0%, #123a5e 55%, #061422 100%)'}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1120, height: 90, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0) 62%)'}} />
			<Img src={staticFile('agulha/box.png')} style={{position: 'absolute', left: '50%', top: 130, height: 1030, transform: `translateX(-50%) translateY(${(1 - p) * 300}px) scale(${(0.8 + 0.2 * p) * interpolate(f, [0, 300], [1, 1.04])})`, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.5))'}} />
			<Img src={staticFile('erros/capsula.png')} style={{position: 'absolute', left: 690, top: 1050 - (1 - c) * 500, width: 300, opacity: Math.min(1, c * 3), transform: `rotate(${(1 - c) * -160}deg)`, filter: 'drop-shadow(0 16px 14px rgba(0,0,0,0.5))'}} />
			<Sequence from={F(label)}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 1200, height: 310}}><CtaLabel c="C3" /></div>
			</Sequence>
		</AbsoluteFill>
	);
};

const Captions: React.FC<{id: string; a: number; end: number; top: number}> = ({id, a, end, top}) => {
	const ws = WORDS[id];
	return (
		<>
			{ws.map(([w, s, e], i) => {
				const from = F(a + s);
				const to = i + 1 < ws.length ? F(a + Math.min(ws[i + 1][1], e + 0.35)) : F(Math.min(end, a + e + 0.3));
				return to > from ? (
					<Sequence key={id + i} from={from} durationInFrames={to - from}>
						<div style={{position: 'absolute', left: 20, right: 20, top}}><Word text={w} colour={COLOUR[id] ?? '#fff'} /></div>
					</Sequence>
				) : null;
			})}
		</>
	);
};

const Fx: React.FC<{src: string; at: number; len: number; vol: number}> = ({src, at, len, vol}) => (
	<Sequence from={F(at)} durationInFrames={F(len)}>
		<Audio src={staticFile(`${src}.mp3`)} volume={(k) => vol * interpolate(k, [0, 2, F(len) - 6, F(len)], [0, 1, 1, 0], cl)} />
	</Sequence>
);

export const Dobra: React.FC<{ad: AdId; hook: HookId}> = ({ad, hook}) => {
	const ls = lines(ad, hook);
	const e0 = endAt(ad, hook);
	const end = END[ad];
	const label = WORDS[end.id].find((w) => w[0] === end.label)?.[1] ?? 5;
	const start = (id: string) => ls.find((l) => l.id === id)?.a;
	const total = e0 + end.len;
	const lift = start(LIFT[ad]) ?? 0;
	const fx: [string, string, number, number, number][] = [
		['p2', 'joelheira/rangido', 0, 1.7, 0.2],
		['p5', 'filho/sfx/brilho', 0, 1.2, 0.3],
		['p6', 'dobra/boing', 0.05, 0.48, 0.25],
		['e1', 'joelheira/rangido', 0.9, 1.7, 0.2],
		['e2', 'filho/sfx/brilho', 0, 1.2, 0.3],
		['e4', 'dobra/boing', 0, 0.48, 0.3],
		['e3', 'erros/sfx/pop', 0, 0.4, 0.35],
	];
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			{ls.map((l) =>
				l.looks.map((k, i) => {
					const a = l.a + (k.at ?? 0);
					const b = l.a + (l.looks[i + 1]?.at ?? l.len);
					return (
						<Sequence key={l.id + i} from={F(a)} durationInFrames={F(b) - F(a)}>
							<Shot l={k} len={b - a} push={a > 0} />
						</Sequence>
					);
				}),
			)}
			<AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0) 62%, rgba(0,0,0,0.4) 90%)'}} />
			<Sequence from={F(e0)}><Pack label={label} /></Sequence>
			<Sequence durationInFrames={F(4)}><Title rows={TITLE[ad]} /></Sequence>
			{ls.map((l) => <Captions key={l.id} id={l.id} a={l.a} end={l.a + l.len} top={1440} />)}
			<Captions id={end.id} a={e0} end={total} top={1610} />
			{ls.map((l) => <Sequence key={`v${l.id}`} from={F(l.a)}><Audio src={staticFile(`dobra/${l.id}.mp3`)} /></Sequence>)}
			<Sequence from={F(e0)}><Audio src={staticFile(`dobra/${end.id}.mp3`)} /></Sequence>
			<Audio src={staticFile('dobra/comedia.mp3')} volume={(k) => interpolate(k, [0, 8, F(lift), F(lift) + 12, F(total) - 24, F(total)], [0.1, 0.13, 0.13, 0.19, 0.19, 0], cl)} />
			{ls.slice(1).map((l) => <Fx key={`w${l.id}`} src="erros/sfx/whoosh" at={l.a - 0.08} len={0.5} vol={0.16} />)}
			{fx.map(([id, src, dt, len, vol]) => {
				const s = start(id);
				return s === undefined ? null : <Fx key={id + src} src={src} at={s + dt} len={len} vol={vol} />;
			})}
			{ls.flatMap((l) => l.looks.filter((k) => k.src === 'dobra').map((k) => <Fx key={`d${l.id}`} src="dobra/boing2" at={l.a + (k.at ?? 0) + 0.15} len={1.2} vol={0.25} />))}
			<Fx src="erros/sfx/pop" at={e0 + label + 0.2} len={0.4} vol={0.35} />
		</AbsoluteFill>
	);
};
