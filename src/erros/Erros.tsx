import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {Caption, CtaLabel, INS_H, Ins, InsertPanel, SHIFT, blocks, insAmt} from '../agulha/Agulha';
import type {HookId, W} from '../agulha/words';
import {WORDS} from './words';

export const ER_FPS = 30;
const F = (s: number) => Math.round(s * ER_FPS);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const TAKE: Record<HookId, number> = {H1: 41.68, H2: 42.84, H3: 42.44};
const CTA_LEN = 4.8;
const TAIL = 0.95;
export const errosDuration = (h: HookId) => F(TAKE[h] + CTA_LEN + TAIL);

// start (or end) of a phrase in the word list
const at = (ws: W[], phrase: string, end = false) => {
	const p = phrase.split(' ');
	const i = ws.findIndex((_, k) => p.every((x, j) => ws[k + j]?.[0] === x));
	if (i < 0) throw new Error(`phrase not found: ${phrase}`);
	return end ? ws[i + p.length - 1][2] : ws[i][1];
};

const Clip: React.FC<{src: string; from?: number; pos?: string}> = ({src, from = 0, pos = '50% 50%'}) => (
	<OffthreadVideo src={staticFile(`erros/i/${src}`)} muted startFrom={F(from)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
);

// real capsule dropping into the palm; `land` = second it touches the hand
const PalmDrop: React.FC<{land: number}> = ({land}) => {
	const t = useCurrentFrame() / ER_FPS;
	const fall = 0.3;
	const p = interpolate(t, [land - fall, land], [0, 1], cl);
	const bounce = t > land ? Math.abs(Math.sin((t - land) * 17)) * Math.exp(-(t - land) * 11) * 46 : 0;
	const y = -(1 - p * p) * 1500 - bounce;
	const settled = t > land + 0.34;
	const rot = (1 - p) * -170 + (t > land ? Math.sin((t - land) * 20) * Math.exp(-(t - land) * 10) * 12 : 0);
	const x = Math.sin(t * 2.1) * 6;
	const dip = t > land ? Math.sin(Math.min(1, (t - land) / 0.25) * Math.PI) * 7 : 0;
	return (
		<AbsoluteFill style={{transform: `translate(${x}px, ${Math.sin(t * 1.8) * 5 + dip}px) scale(1.05)`}}>
			<div style={{position: 'absolute', left: -4, top: 0, width: 1088, height: 1920}}>
				<Img src={staticFile(settled ? 'erros/palma2.jpg' : 'erros/palma.jpg')} style={{position: 'absolute', width: 1088, height: 1920}} />
				{!settled && t > land - fall ? (
					<Img src={staticFile('erros/capsula.png')} style={{position: 'absolute', left: 396, top: 1406 + y, width: 217, height: 124, transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 ${6 + (1 - p) * 30}px ${5 + (1 - p) * 14}px rgba(60,25,10,0.5))`}} />
				) : null}
			</div>
		</AbsoluteFill>
	);
};

// two columns, one at a time
const Types: React.FC<{second: number}> = ({second}) => {
	const f = useCurrentFrame();
	// the first card fills the panel until the second one pushes in
	const open = interpolate(f, [F(second), F(second) + 9], [1, 0], {...cl, easing: (x) => 1 - Math.pow(1 - x, 3)});
	const col = (k: number, start: number) => {
		const p = spring({frame: f - start, fps: ER_FPS, config: {damping: 16, stiffness: 130}});
		const dim = k === 0 ? interpolate(f, [F(second), F(second) + 8], [1, 0.62], cl) : 1;
		return (
			<div style={{position: 'absolute', left: k ? 540 + open * 540 : 0, top: 0, width: k ? 540 : 540 + open * 540, height: INS_H, overflow: 'hidden', transform: k ? undefined : `translateY(${(1 - p) * -INS_H}px)`, filter: `brightness(${dim})`}}>
				{k === 0 ? <Img src={staticFile('erros/pele.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Clip src="knee.mp4" from={0.6} />}
				<AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0.05) 35%, rgba(0,0,0,0.78) 78%)'}} />
				<div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: 'AdMont', fontWeight: 900, color: '#fff', lineHeight: 1.05}}>
					<div style={{fontSize: 92, color: k ? '#8fd3ff' : '#ffd21f'}}>{k ? 'TIPO II' : 'TIPO I'}</div>
					<div style={{fontSize: k ? 58 : 76, marginTop: 14}}>{k ? 'CARTILAGEM' : 'PELE'}</div>
				</div>
			</div>
		);
	};
	return (
		<AbsoluteFill style={{background: '#17120f'}}>
			{col(0, 2)}
			{col(1, F(second))}
			<div style={{position: 'absolute', left: 537 + open * 543, top: 0, width: 6, height: INS_H, background: '#fff'}} />
		</AbsoluteFill>
	);
};

export type ArticleText = {kicker: string; title: string; img: string; before: string[]; after: string[]};
// stand-in for the screen recording of the real article
export const ArticleScroll: React.FC<{a: ArticleText; to: number}> = ({a, to}) => {
	const t = useCurrentFrame() / ER_FPS;
	const y = interpolate(t, [0.25, 1.7], [0, -to], {...cl, easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)});
	const hl = interpolate(t, [1.8, 2.3], [0, 1], cl);
	const p: React.CSSProperties = {fontSize: 38, lineHeight: 1.42, color: '#3a3a3a', marginTop: 26, fontWeight: 500};
	return (
		<AbsoluteFill style={{background: '#fff', fontFamily: 'AdMont', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 80, right: 80, top: 60 + y}}>
				<div style={{fontSize: 28, fontWeight: 700, color: '#b4532a', letterSpacing: 2}}>{a.kicker}</div>
				<div style={{fontSize: 66, fontWeight: 900, color: '#191919', lineHeight: 1.1, marginTop: 16}}>{a.title}</div>
				<Img src={staticFile(a.img)} style={{width: '100%', height: 480, objectFit: 'cover', borderRadius: 14, marginTop: 30, display: 'block'}} />
				{a.before.map((x) => <div key={x} style={p}>{x}</div>)}
				<div style={{fontSize: 74, fontWeight: 900, color: '#191919', lineHeight: 1.14, marginTop: 60}}>
					<span style={{background: 'linear-gradient(transparent 58%, #ffd95c 58%)', backgroundSize: `${hl * 100}% 100%`, backgroundRepeat: 'no-repeat'}}>O Truque da Dobradiça</span>
				</div>
				{a.after.map((x) => <div key={x} style={p}>{x}</div>)}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 330, background: 'linear-gradient(rgba(255,255,255,0), #fff 45%)'}} />
		</AbsoluteFill>
	);
};
const ART: ArticleText = {
	kicker: 'JOELHOS E ARTICULAÇÕES',
	title: 'Os 3 erros de quem tem joelho ruim',
	img: 'erros/artigo.jpg',
	before: ['Pomada na gaveta, joelheira na bolsa e a poltrona de sempre. O joelho avisa nas coisas pequenas do dia.', 'O joelho funciona como uma dobradiça, e dentro dela tem cartilagem.'],
	after: ['Junta parada endurece. Por isso a rotina começa com movimento leve, todo dia, no seu ritmo.', 'Separe cinco minutos, sente numa cadeira firme e comece devagar.', 'Se o joelho estiver quente ou muito inchado, procure o médico antes.'],
};

const CTA_AT = 0.75;

const Full: React.FC<{len: number; origin?: string; children: React.ReactNode}> = ({len, origin = '50% 50%', children}) => {
	const t = useCurrentFrame() / ER_FPS;
	const a = interpolate(t, [0, 0.1], [0, 1], cl);
	return (
		<AbsoluteFill style={{opacity: a, overflow: 'hidden'}}>
			<AbsoluteFill style={{transformOrigin: origin, transform: `scale(${1.12 - a * 0.1 + (t / len) * 0.05})`}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

const TITLES = [['TRATAR', 'SÓ A DOR'], ['QUALQUER', 'COLÁGENO'], ['PARAR DE', 'SE MEXER']];
const BigNumber: React.FC<{n: number; hide: number}> = ({n, hide}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f, fps: ER_FPS, config: {damping: 12, stiffness: 170}});
	const q = spring({frame: f - 7, fps: ER_FPS, config: {damping: 18}});
	return (
		<div style={{position: 'absolute', left: 56, top: 84, display: 'flex', alignItems: 'center', gap: 28, opacity: (1 - hide) * Math.min(1, p * 2)}}>
			<div style={{width: 212, height: 212, borderRadius: 34, background: '#d8232a', color: '#fff', fontFamily: 'AdMont', fontWeight: 900, fontSize: 184, lineHeight: '208px', textAlign: 'center', transform: `scale(${p}) rotate(${(1 - p) * -14}deg)`, boxShadow: '0 12px 28px rgba(0,0,0,0.4)'}}>{n}</div>
			<div style={{opacity: q, transform: `translateX(${(1 - q) * -50}px)`, background: '#fff', color: '#141414', fontFamily: 'AdMont', fontWeight: 900, fontSize: 60, lineHeight: 1.06, padding: '18px 26px', borderRadius: 14, boxShadow: '0 10px 24px rgba(0,0,0,0.3)'}}>{TITLES[n - 1].map((l) => <div key={l}>{l}</div>)}</div>
		</div>
	);
};

const TopText: React.FC<{lines: string[]; size: number; bg: string; fg: string; out?: number}> = ({lines, size, bg, fg, out}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f, fps: ER_FPS, config: {damping: 16}});
	const o = out ? interpolate(f, [out - 7, out], [1, 0], cl) : 1;
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top: 92, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p * o, transform: `translateY(${(1 - p) * -40}px)`}}>
			{lines.map((l) => (
				<div key={l} style={{fontFamily: 'AdMont', fontWeight: 900, fontSize: size, lineHeight: 1.05, color: fg, background: bg, padding: '10px 24px', marginTop: -2, borderRadius: 10, whiteSpace: 'nowrap'}}>{l}</div>
			))}
		</div>
	);
};

export const Erros: React.FC<{hook: HookId}> = ({hook}) => {
	const f = useCurrentFrame();
	const t = f / ER_FPS;
	const h = WORDS[hook];
	const off = TAKE[hook];
	const end = off + CTA_LEN + TAIL;
	const e1 = at(h, 'Erro um:') - 0.05;
	const e2 = at(h, 'Erro dois:') - 0.05;
	const e3 = at(h, 'Erro três:') - 0.05;
	const ok = at(h, 'E o certo?') - 0.05;
	const idea = at(h, 'É a ideia') - 0.05;
	const med = at(h, 'Se o joelho') - 0.05;

	const skin = at(h, 'O da pele') - 0.05;
	const capsStart = at(h, 'cobre e') - 0.1;
	const split: Ins[] = [
		{at: skin, len: at(h, 'o tipo dois.', true) + 0.2 - skin, el: <Types second={at(h, 'O da cartilagem') - skin + 0.05} />},
		{at: off + CTA_AT, len: end + 1 - off - CTA_AT, el: <ArticleScroll a={ART} to={1010} />},
	];
	const full: (Ins & {origin?: string})[] = [
		{at: at(h, 'A pomada') - 0.05, len: at(h, 'A dobradiça') - at(h, 'A pomada'), el: <Clip src="gaveta.mp4" from={0.5} />},
		{at: at(h, 'parar de') - 0.05, len: at(h, 'Junta parada') - at(h, 'parar de') - 0.05, origin: '0% 35%', el: <div style={{width: '100%', height: '100%', filter: 'brightness(1.28) contrast(1.04)'}}><Clip src="poltrona.mp4" /></div>},
		{at: at(h, 'nutriente') - 0.05, len: at(h, 'todo dia.', true) - at(h, 'nutriente') + 0.15, el: <Clip src="knee.mp4" />},
		{at: capsStart, len: at(h, 'uma cápsula.', true) + 0.45 - capsStart, el: <PalmDrop land={at(h, 'cápsula.') + 0.1 - capsStart} />},
	];
	const e = Math.max(...split.map((s) => insAmt(s, t)));

	// a cut with a light zoom at every item
	const cuts: [number, number][] = [[0, 1.0], [e1, 1.09], [e2, 1.0], [e3, 1.1], [ok, 1.01], [idea, 1.08], [med, 1.0], [off, 1.07]];
	const c = [...cuts].reverse().find((x) => t >= x[0] - 0.001) ?? cuts[0];
	const z = c[1] + Math.min(0.035, (t - c[0]) * 0.006) + 0.015;
	const sx = Math.sin(t * 0.9) * 2.5;
	const sy = Math.sin(t * 0.7 + 2) * 2.5;

	const ws: W[] = [...h, ...WORDS.C1.map(([w, a, b]): W => [w, a + off, b + off])];
	const caps = blocks(ws);
	const last = F(CTA_LEN) - 1;
	const ctaVid = <OffthreadVideo src={staticFile('erros/a/c1.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
	const nums = [[e1, e2], [e2, e3], [e3, ok]];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `translateY(${e * SHIFT}px)`}}>
				<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${z})`, transformOrigin: '50% 45%'}}>
					<Sequence durationInFrames={F(off)}>
						<OffthreadVideo src={staticFile(`erros/a/${hook.toLowerCase()}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					</Sequence>
					<Sequence from={F(off)} durationInFrames={last}>{ctaVid}</Sequence>
					<Sequence from={F(off) + last}>
						<Freeze frame={last - 1}>{React.cloneElement(ctaVid, {muted: true})}</Freeze>
					</Sequence>
				</AbsoluteFill>
			</AbsoluteFill>
			{nums.map(([a, b], k) => (
				<Sequence key={k} from={F(a)} durationInFrames={F(b) - F(a)}>
					<BigNumber n={k + 1} hide={Math.min(1, e * 4)} />
				</Sequence>
			))}
			{split.map((s, k) => (
				<Sequence key={`s${k}`} from={F(s.at - 0.12)} durationInFrames={F(s.len + 0.24) + 1}>
					<InsertPanel len={s.len + 0.24} amt={insAmt(s, t)}>{s.el}</InsertPanel>
				</Sequence>
			))}
			{full.map((s, k) => (
				<Sequence key={`f${k}`} from={F(s.at)} durationInFrames={F(s.len)}>
					<Full len={s.len} origin={s.origin}>{s.el}</Full>
				</Sequence>
			))}
			<Sequence from={F(off + CTA_AT)}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: INS_H}}>
					<CtaLabel c="C1" />
				</div>
			</Sequence>
			<Sequence durationInFrames={F(4)}>
				<TopText lines={['3 ERROS DE QUEM', 'TEM JOELHO RUIM']} size={90} bg="#fff" fg="#141414" out={F(4)} />
			</Sequence>
			<Sequence from={F(med)} durationInFrames={F(off) - F(med)}>
				<TopText lines={['QUENTE, INCHADO OU TRAVADO?', 'MÉDICO PRIMEIRO.']} size={53} bg="#d8232a" fg="#fff" />
			</Sequence>
			{caps.map((k, i) => {
				const next = i + 1 < caps.length ? caps[i + 1].a : k.b + 0.5;
				const stop = Math.min(next, k.b + 0.4);
				return (
					<Sequence key={`c${i}`} from={F(k.a)} durationInFrames={Math.max(3, F(stop) - F(k.a))}>
						<div style={{position: 'absolute', left: 0, right: 0, top: 1085 + e * SHIFT}}>
							<Caption text={k.text} />
						</div>
					</Sequence>
				);
			})}
			<Audio src={staticFile('erros/bed.mp3')} volume={(k) => interpolate(k, [0, 20, F(end) - 20, F(end)], [0, 0.07, 0.07, 0], cl)} />
			{[...full, ...split].map((s, k) => (
				<Sequence key={`w${k}`} from={Math.max(0, F(s.at) - 4)} durationInFrames={24}>
					<Audio src={staticFile('erros/sfx/whoosh.mp3')} volume={0.2} />
				</Sequence>
			))}
			{nums.map(([a], k) => (
				<Sequence key={`p${k}`} from={F(a)} durationInFrames={20}>
					<Audio src={staticFile('erros/sfx/pop.mp3')} volume={0.3} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
