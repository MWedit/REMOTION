import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {BoxCard, Caption, CtaLabel, INS_H, InsertPanel, SHIFT, blocks, insAmt} from '../agulha/Agulha';
import type {HookId, W} from '../agulha/words';
import {WORDS} from './words';

export const FI_FPS = 30;
const F = (s: number) => Math.round(s * FI_FPS);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const TAIL = 1.3;
const FADE = 7;
const MUTED = 0.5; // the house is almost drained of colour until the capsule shows up

const lastEnd = (h: HookId) => WORDS[h][WORDS[h].length - 1][2];
export const filhoDuration = (h: HookId) => F(lastEnd(h) + TAIL);

// start (or end) of a phrase in the word list
const at = (ws: W[], phrase: string, end = false) => {
	const p = phrase.split(' ');
	const i = ws.findIndex((_, k) => p.every((x, j) => ws[k + j]?.[0] === x));
	if (i < 0) throw new Error(`phrase not found: ${phrase}`);
	return end ? ws[i + p.length - 1][2] : ws[i][1];
};

type Shot = {at: number; src?: string; from?: number; rate?: number; origin?: string; el?: React.ReactNode; colour?: boolean};

const Clip: React.FC<{src: string; from?: number; rate?: number}> = ({src, from = 0, rate = 1}) => (
	<OffthreadVideo src={staticFile(`filho/i/${src}.mp4`)} muted startFrom={F(from)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
);

// slow push-in and a soft dissolve from the shot before
const ShotView: React.FC<{len: number; origin?: string; first: boolean; children: React.ReactNode}> = ({len, origin = '50% 40%', first, children}) => {
	const f = useCurrentFrame();
	const z = interpolate(f, [0, F(len)], [1.02, 1.08], cl);
	return (
		<AbsoluteFill style={{opacity: first ? 1 : interpolate(f, [0, FADE], [0, 1], cl)}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: origin}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

// real capsule dropping into the palm with the real box behind; `land` = second it touches the hand
const Palm: React.FC<{land: number}> = ({land}) => {
	const f = useCurrentFrame();
	const t = f / FI_FPS;
	const fall = 0.3;
	const p = interpolate(t, [land - fall, land], [0, 1], cl);
	const bounce = t > land ? Math.abs(Math.sin((t - land) * 17)) * Math.exp(-(t - land) * 11) * 46 : 0;
	const y = -(1 - p * p) * 1500 - bounce;
	const settled = t > land + 0.34;
	const rot = (1 - p) * -170 + (t > land ? Math.sin((t - land) * 20) * Math.exp(-(t - land) * 10) * 12 : 0);
	const dip = t > land ? Math.sin(Math.min(1, (t - land) / 0.25) * Math.PI) * 7 : 0;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `translate(${Math.sin(t * 2.1) * 6}px, ${Math.sin(t * 1.8) * 5 + dip}px) scale(1.05)`}}>
				<div style={{position: 'absolute', left: -4, top: 0, width: 1088, height: 1920}}>
					<Img src={staticFile(settled ? 'erros/palma2.jpg' : 'erros/palma.jpg')} style={{position: 'absolute', width: 1088, height: 1920}} />
					{!settled && t > land - fall ? (
						<Img src={staticFile('erros/capsula.png')} style={{position: 'absolute', left: 396, top: 1406 + y, width: 217, height: 124, transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 ${6 + (1 - p) * 30}px ${5 + (1 - p) * 14}px rgba(60,25,10,0.5))`}} />
					) : null}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// question sticker for the first four seconds: no name, photo or @
const Question: React.FC = () => {
	const f = useCurrentFrame();
	const p = spring({frame: f + 6, fps: FI_FPS, config: {damping: 18}});
	const out = interpolate(f, [F(3.75), F(4)], [1, 0], cl);
	return (
		<div style={{position: 'absolute', left: 120, right: 120, top: 1010, opacity: out, transform: `scale(${0.9 + 0.1 * p})`, borderRadius: 38, overflow: 'hidden', boxShadow: '0 14px 40px rgba(0,0,0,0.4)', fontFamily: 'AdMont', textAlign: 'center'}}>
			<div style={{background: '#262626', color: '#fff', fontWeight: 700, fontSize: 38, padding: '20px 30px'}}>Me faz uma pergunta</div>
			<div style={{background: '#fff', color: '#141414', fontWeight: 800, fontSize: 66, lineHeight: 1.12, padding: '34px 30px 40px'}}>TENHO MEDO DE DAR TRABALHO</div>
		</div>
	);
};

export const Filho: React.FC<{hook: HookId}> = ({hook}) => {
	const f = useCurrentFrame();
	const t = f / FI_FPS;
	const ws = WORDS[hook];
	const end = lastEnd(hook) + TAIL;
	const A = (p: string, e = false) => at(ws, p, e);
	const cap = A('O Cartilax é') - 0.1;
	const cta = A('O Cartilax tá') - 0.1;
	const opening: Record<HookId, Shot[]> = {
		H1: [{at: 0, src: 'joelho'}, {at: hook === 'H1' ? A('O que tira') - 0.1 : 0, src: 'sala'}],
		H2: [{at: 0, src: 'sala'}, {at: hook === 'H2' ? A('esconde') - 0.1 : 0, src: 'joelho'}],
		H3: [{at: 0, src: 'desliga', from: 0.3}],
	};
	const shots: Shot[] = [
		...opening[hook],
		{at: A('Ela não conta') - 0.12, src: 'escada', origin: '50% 70%'},
		{at: A('Não conta que') - 0.12, src: 'azulejo', rate: 0.72},
		{at: A('Não conta porque') - 0.12, src: 'rosto'},
		{at: A('E ela gosta') - 0.12, src: 'sala', from: 2.6},
		{at: A('Do café') - 0.12, src: 'cafe'},
		{at: A('Da chave') - 0.12, src: 'chave', from: 2.7, origin: '40% 35%'},
		{at: A('Cuidar da') - 0.12, src: 'dobradica', origin: '50% 45%'},
		{at: cap, colour: true, el: <Palm land={A('cápsula') + 0.1 - cap} />},
		{at: A('Junto com') - 0.12, src: 'casal', colour: true},
		{at: A('barra') - 0.12, src: 'barra', colour: true},
		{at: A('E conta pro') - 0.12, src: 'liga', rate: 0.8, colour: true},
		{at: A('O Cartilax tá') - 0.35, src: 'final', rate: 0.95, colour: true},
	];
	const lenOf = (k: number) => (k + 1 < shots.length ? shots[k + 1].at : end) - shots[k].at;
	const ins = {at: cta, len: end - cta + 1, el: null};
	const e = insAmt(ins, t);
	const caps = blocks(ws);
	const sat = interpolate(t, [cap, cap + 1.1], [MUTED, 1.04], cl);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `translateY(${e * SHIFT}px)`, filter: `saturate(${sat})`}}>
				{shots.map((s, k) => (
					<Sequence key={k} from={F(s.at)} durationInFrames={Math.min(F(end), F(s.at + lenOf(k)) + FADE + 1) - F(s.at)}>
						<ShotView len={lenOf(k)} origin={s.origin} first={k === 0}>{s.el ?? <Clip src={s.src as string} from={s.from} rate={s.rate} />}</ShotView>
					</Sequence>
				))}
				<AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0) 55%, rgba(0,0,0,0.32) 85%)'}} />
			</AbsoluteFill>
			<Sequence from={F(cta - 0.12)}>
				<InsertPanel len={end - cta + 0.12} amt={e}><BoxCard /></InsertPanel>
			</Sequence>
			<Sequence from={F(A('com preço') - 0.25)}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: INS_H}}><CtaLabel c="C3" /></div>
			</Sequence>
			<Sequence durationInFrames={F(4)}><Question /></Sequence>
			{caps.map((k, i) => {
				const stop = Math.min(i + 1 < caps.length ? caps[i + 1].a : k.b + 0.5, k.b + 0.4);
				return (
					<Sequence key={`c${i}`} from={F(k.a)} durationInFrames={Math.max(3, F(stop) - F(k.a))}>
						<div style={{position: 'absolute', left: 0, right: 0, top: 1370 + e * 330}}><Caption text={k.text} /></div>
					</Sequence>
				);
			})}
			<Audio src={staticFile(`filho/${hook.toLowerCase()}.mp3`)} />
			<Audio src={staticFile('filho/piano.mp3')} volume={(k) => interpolate(k, [0, 15, F(cap), F(cap) + 30, F(end) - 24, F(end)], [0.12, 0.17, 0.17, 0.22, 0.22, 0], cl)} />
			{SFX.map(([src, phrase, dt, len, vol]) => (
				<Sequence key={src} from={F(A(phrase) + dt)} durationInFrames={F(len)}>
					<Audio src={staticFile(`filho/sfx/${src}.mp3`)} volume={(k) => vol * interpolate(k, [0, 4, F(len) - 10, F(len)], [0, 1, 1, 0], cl)} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};

const SFX: [string, string, number, number, number][] = [
	['agua', 'Do café', -0.12, 1.6, 0.35],
	['chave', 'Da chave', -0.1, 1.4, 0.4],
	['brilho', 'cápsula', 0.05, 1.2, 0.25],
];
