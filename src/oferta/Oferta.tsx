import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, Freeze, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import edl from './edl.json';
import {Botao, Cal, Cards, Estoque, Final, Fone, Garantia, Jarros, Kit, Kits3, Livro, Par, Pilha, Pote, Rastreio, Split, Suporte, Tempo, Conta} from './Pecas';
import {A, CG, Seta} from './base';

if (typeof document !== 'undefined') {
	const h = delayRender('fontes do bloco de oferta');
	Promise.all([
		new FontFace('Anton', `url(${staticFile('fonts/anton.ttf')})`).load(),
		new FontFace('Mont', `url(${staticFile('fonts/montserrat-var.ttf')})`, {weight: '100 900'}).load(),
	]).then((l) => {
		l.forEach((x) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(x));
		continueRender(h);
	});
}

export type Cena = {k: string; tr: string; f: number; d: number; [x: string]: any};
type Leg = {f: number; d: number; t: string; x?: number};
type Dest = {a: number; m: number; b: number; l1: string; l2: string; cor: string; s1: number; s2: number; l3?: string; l3f?: number; risco?: number; card?: number; claro?: number; seta?: number};

export const CENAS = edl.cenas as Cena[];
const LEG = edl.leg as Leg[];
const DEST = edl.dest as Dest[];
const SOB = edl.sob as {k: string; a: number; b: number; it?: [string, number][]}[];
export const FIM = edl.fim;

const c = (v: number, i: number[], o: number[], e?: (x: number) => number) => interpolate(v, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// ---------------------------------------------------------------- cenas
const Vid: React.FC<{src: string; o?: number; v?: number; z?: number; org?: string; d: number; amp?: number}> = ({src, o = 0, v = 1, z = 1, org = '50% 50%', d, amp = 0.035}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<OffthreadVideo
				muted
				src={staticFile(src)}
				startFrom={Math.round(o * 30)}
				playbackRate={v}
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z * (1 + (amp * f) / Math.max(d, 60))})`, transformOrigin: org}}
			/>
		</AbsoluteFill>
	);
};

const Miolo: React.FC<{q: Cena}> = ({q}) => {
	switch (q.k) {
		case 'b':
			return <Vid src={`oferta/b/${q.n}.mp4`} o={q.o} v={q.v} z={q.z} org={q.org} d={q.d} />;
		case 'w':
			return <Vid src={`oferta/w/${q.n}.mp4`} o={q.o} d={q.d} amp={0.02} />;
		case 'p':
			return <Vid src={`oferta/v/${q.v}.mp4`} o={q.o} d={Math.max(q.d, 150)} amp={0.03} org="50% 30%" />;
		case 'pote':
			return <Pote q={q} />;
		case 'jarros':
			return <Jarros q={q} />;
		case 'cal':
			return <Cal q={q} />;
		case 'tempo':
			return <Tempo q={q} />;
		case 'kits3':
			return <Kits3 q={q} />;
		case 'kit':
			return <Kit q={q} />;
		case 'cards':
			return <Cards />;
		case 'livro':
			return <Livro q={q} />;
		case 'par':
			return <Par q={q} />;
		case 'pilha':
			return <Pilha q={q} />;
		case 'estoque':
			return <Estoque q={q} />;
		case 'botao':
			return <Botao q={q} />;
		case 'fone':
			return <Fone q={q} />;
		case 'rastreio':
			return <Rastreio q={q} />;
		case 'garantia':
			return <Garantia q={q} />;
		case 'suporte':
			return <Suporte />;
		case 'split':
			return <Split q={q} />;
		default:
			return null;
	}
};

// ---------------------------------------------------------------- transições (as mesmas famílias da VSL)
const N = 5;
const Trans: React.FC<{tin: string; tout: string; d: number; id: number; children: React.ReactNode}> = ({tin, tout, d, id, children}) => {
	const f = useCurrentFrame();
	const pi = c(f, [0, N + 1], [1, 0], Easing.out(Easing.quad)); // 1 -> 0 na entrada
	const po = c(f, [d - N, d - 1], [0, 1], Easing.in(Easing.quad)); // 0 -> 1 na saida
	let tx = 0, sc = 1, bx = 0, by = 0, br = 1, clip: string | undefined;
	if ((tin === 'whip' || tin === 'whipin') && pi > 0) {
		tx += 14 * pi; sc += 0.32 * pi; bx += 70 * pi; br += 0.75 * pi;
	}
	if (tout === 'whip' && po > 0) {
		tx -= 14 * po; sc += 0.32 * po; bx += 70 * po; br += 0.75 * po;
	}
	if (tin === 'zoom' && pi > 0) {
		sc += 0.45 * pi; bx += 16 * pi; by += 16 * pi;
	}
	if (tout === 'zoom' && po > 0) {
		sc += 0.55 * po; bx += 18 * po; by += 18 * po;
	}
	if (tin === 'burn' && pi > 0) {
		sc += 0.1 * pi; bx += 12 * pi; by += 12 * pi; br += 0.35 * pi;
	}
	if (tout === 'burn' && po > 0) {
		sc += 0.1 * po; bx += 12 * po; by += 12 * po; br += 0.35 * po;
	}
	if (tin === 'red' && f < 7) {
		tx += (random(`r${id}${f}`) - 0.5) * 3 * pi; sc += 0.07 * pi;
	}
	if (tin === 'glitch' && f < 7) {
		tx += (random(`g${id}${f}`) - 0.5) * 7 * pi; sc += 0.06;
	}
	if (tin === 'tear' && f < 9) {
		const y = c(f, [0, 8], [-14, 114]);
		clip = rasgo(y, id, 0);
	}
	const blur = bx > 0.6 || by > 0.6;
	return (
		<AbsoluteFill style={{clipPath: clip, overflow: 'hidden'}}>
			{blur ? (
				<svg width="0" height="0" style={{position: 'absolute'}}>
					<filter id={`m${id}`} x="-10%" y="-10%" width="120%" height="120%">
						<feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} edgeMode="duplicate" />
					</filter>
				</svg>
			) : null}
			<AbsoluteFill style={{transform: `translateX(${tx}%) scale(${sc})`, filter: `${blur ? `url(#m${id}) ` : ''}${br !== 1 ? `brightness(${br})` : ''}` || undefined}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

// borda de papel rasgado: revela a cena nova de cima para baixo na diagonal
const pontos = (y: number, id: number, dy: number) =>
	new Array(41).fill(0).map((_, i) => [(i * 100) / 40, y + dy + (i / 40 - 0.5) * -13 + (random(`t${id}-${i}`) - 0.5) * 2.4] as [number, number]);
const rasgo = (y: number, id: number, dy: number) => `polygon(0% -30%, 100% -30%, ${pontos(y, id, dy).reverse().map(([a, b]) => `${a}% ${b}%`).join(', ')})`;

const SobreCorte: React.FC<{tr: string; f: number; id: number}> = ({tr, f, id}) => {
	// f: quadros em relação ao corte (negativo = antes)
	if (tr === 'flash') {
		const o = f < 0 ? c(f, [-3, 0], [0, 0.95]) : c(f, [0, 8], [1, 0]);
		return <AbsoluteFill style={{background: '#fff', opacity: o}} />;
	}
	if (tr === 'red') {
		const o = f < 0 ? c(f, [-3, 0], [0, 0.6]) : c(f, [0, 9], [0.85, 0]);
		return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #ff3a2a 0%, #b30000 70%)', opacity: o, mixBlendMode: f < 0 ? 'normal' : 'screen'}} />;
	}
	if (tr === 'burn') {
		const o = f < 0 ? c(f, [-7, 0], [0, 1]) : c(f, [0, 11], [1, 0]);
		const x = c(f, [-7, 11], [118, -20]);
		return (
			<AbsoluteFill style={{opacity: o}}>
				<AbsoluteFill style={{background: '#e2560f', opacity: 0.62}} />
				<AbsoluteFill style={{background: `radial-gradient(ellipse 78% 105% at ${x}% ${38 + 22 * random(`b${id}`)}%, #fff6d6 0%, #ffd06a 17%, #ff9a2e 36%, rgba(240,88,14,.85) 58%, rgba(150,28,0,.45) 80%, rgba(90,10,0,0) 100%)`}} />
				<AbsoluteFill style={{background: `radial-gradient(ellipse 34% 48% at ${x + 36}% 80%, #fff2c8 0%, rgba(255,166,60,.8) 34%, rgba(230,80,10,.35) 68%, transparent 100%)`}} />
			</AbsoluteFill>
		);
	}
	if (tr === 'tear' && f >= 0 && f < 9) {
		const y = c(f, [0, 8], [-14, 114]);
		const p = pontos(y, id, 0);
		const q = pontos(y, id + 7, 5.5).reverse();
		return (
			<svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{position: 'absolute', width: '100%', height: '100%', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,.45))'}}>
				<polygon points={[...p, ...q].map(([a, b]) => `${a},${b}`).join(' ')} fill="#fdfdfb" />
			</svg>
		);
	}
	if (tr === 'glitch' && f >= -1 && f < 6) {
		return (
			<AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.75}}>
				{new Array(9).fill(0).map((_, i) => {
					const k = `${id}-${f}-${i}`;
					return <div key={i} style={{position: 'absolute', left: `${random(`x${k}`) * 90 - 20}%`, top: `${random(`y${k}`) * 100}%`, width: `${20 + random(`w${k}`) * 70}%`, height: 6 + random(`h${k}`) * 60, background: ['#19e0ff', '#ff2a4d', '#e9ffe9', '#2b2bff'][i % 4], opacity: 0.25 + random(`o${k}`) * 0.4}} />;
				})}
			</AbsoluteFill>
		);
	}
	return null;
};

// ---------------------------------------------------------------- legenda e destaque
const Legenda: React.FC<{l: Leg; y: number}> = ({l, y}) => {
	const f = useCurrentFrame();
	if (l.x) {
		const g = f < 5;
		const w = c(f, [0, 5], [0.55, 1], Easing.out(Easing.quad));
		return (
			<AbsoluteFill>
				<div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: 'translateY(-50%)'}}>
					<div style={{background: '#16474b', borderRadius: 9, padding: '9px 20px 11px', boxShadow: '0 0 0 2px rgba(12,48,52,.9)', clipPath: `inset(0 ${(1 - w) * 50}% 0 ${(1 - w) * 50}%)`}}>
						<A s={Math.min(58, (58 * 33) / Math.max(l.t.length, 18))} cor="#fff" st={7} style={{filter: g ? `blur(${(5 - f) * 0.9}px)` : undefined, transform: `translateX(${g ? (random(`lg${l.f}${f}`) - 0.5) * 26 : 0}px)`}}>
							{l.t}
						</A>
					</div>
				</div>
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${c(f, [0, 3], [0.96, 1])})`}}>
				<div
					style={{
						background: '#174f0f', borderRadius: 10, padding: '11px 19px 15px', whiteSpace: 'nowrap', color: '#fff', fontFamily: 'Mont', fontWeight: 700, fontSize: 45, lineHeight: 1.1, letterSpacing: '-0.035em',
						textShadow: '0 0 5px #000, 0 0 5px #000, 2px 3px 3px #000, -2px 2px 3px #000, 2px -1px 3px #000, -2px -1px 3px #000',
					}}
				>
					{l.t}
				</div>
			</div>
		</AbsoluteFill>
	);
};

const COR: Record<string, string> = {r: '#b81016', g: '#18a71a'};
const Destaque: React.FC<{h: Dest}> = ({h}) => {
	const f = useCurrentFrame() + h.a;
	const on = (t: number) => ({opacity: c(f, [t, t + 4], [0, 1]), transform: `scale(${c(f, [t, t + 5], [0.86, 1], Easing.out(Easing.back(1.6)))})`, filter: f < t + 4 ? `blur(${(t + 4 - f) * 2.2}px)` : undefined});
	const sai = c(f, [h.b - 3, h.b], [1, 0]);
	const m = Math.min(h.m, h.a + 42);
	const ac = /[ÁÀÂÃÉÊÍÓÔÕÚ]/.test(h.l2) ? 0.09 * h.s2 : 0;
	const topo = h.claro ? 262 : h.l3 ? 690 : 716;
	return (
		<AbsoluteFill style={{opacity: sai}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: topo, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<div style={on(h.a)}>
						<A s={h.s1} cor="#fff" st={15}>{h.l1}</A>
					</div>
					<div style={{...on(m), marginTop: 13 + ac}}>
						<A s={h.s2} cor={COR[h.cor]} st={17}>{h.l2}</A>
					</div>
					{h.risco ? (
						<div style={{position: 'absolute', left: '-3%', right: '-3%', top: '50%', height: 24, marginTop: -12, transform: 'rotate(-11deg)'}}>
							<div style={{height: 24, width: `${c(f, [h.risco, h.risco + 6], [0, 100])}%`, background: '#ff1f1f', borderRadius: 12, boxShadow: '0 0 0 6px #000, 0 8px 16px rgba(0,0,0,.6)', opacity: f >= h.risco ? 1 : 0}} />
						</div>
					) : null}
				</div>
				{h.l3 && h.l3f ? (
					<div style={{...on(h.l3f), marginTop: 22}}>
						<A s={76} cor="#fff" st={13}>{h.l3}</A>
					</div>
				) : null}
			</div>
			{h.seta ? <Seta y={985} s={1.5} /> : null}
		</AbsoluteFill>
	);
};

export const Oferta: React.FC<{som?: boolean}> = ({som = true}) => {
	const f = useCurrentFrame();
	const h = DEST.find((x) => f >= x.a && f < x.b);
	const seg = h ? DEST.find((x) => x.a === h.b) : undefined;
	const ant = h ? DEST.find((x) => x.b === h.a) : undefined;
	const conta = SOB.find((x) => x.k === 'conta')!;
	const fin = SOB.find((x) => x.k === 'final')!;
	let b = 0;
	if (h && !h.card) b = Math.min(ant && !ant.card ? 1 : c(f, [h.a, h.a + 5], [0, 1]), seg && !seg.card ? 1 : c(f, [h.b - 4, h.b], [1, 0]));
	const bc = f >= conta.a && f < conta.b ? Math.min(c(f, [conta.a, conta.a + 6], [0, 1]), c(f, [conta.b - 5, conta.b], [1, 0])) : 0;
	const blur = b * (h?.claro ? 0 : 11) + bc * 7;
	const br = (1 - b * (h?.claro ? 0.3 : 0.54)) * (1 - bc * 0.45);
	const vis = CENAS.map((q, i) => ({q, i})).filter(({q, i}) => f >= q.f - 12 && f < q.f + q.d + (CENAS[i + 1]?.tr === 'tear' ? 9 : 0) + 12);
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<AbsoluteFill style={{filter: blur > 0.3 || br < 0.999 ? `blur(${blur.toFixed(2)}px) brightness(${br.toFixed(3)})` : undefined, transform: blur > 0.3 ? `scale(${1 + blur * 0.0045})` : undefined}}>
				{CENAS.map((q, i) => (
					<Sequence key={i} from={q.f} durationInFrames={q.d + (CENAS[i + 1]?.tr === 'tear' ? 9 : 0)} layout="none">
						<Trans tin={q.tr} tout={CENAS[i + 1]?.tr ?? 'cut'} d={q.d} id={i}>
							<Miolo q={q} />
						</Trans>
					</Sequence>
				))}
				{vis.map(({q, i}) => (f >= q.f - 8 && f < q.f + 12 ? <SobreCorte key={i} tr={q.tr} f={f - q.f} id={i} /> : null))}
			</AbsoluteFill>
			{bc > 0 ? <Conta it={conta.it!} o={bc} /> : null}
			{f >= fin.a ? <Final f={f - fin.a} d={FIM - fin.a} /> : null}
			{LEG.map((l) => (
				<Sequence key={l.f} from={l.f} durationInFrames={l.d} layout="none">
					<Legenda l={l} y={l.f >= fin.a - 8 ? 762 : CG.leg} />
				</Sequence>
			))}
			{DEST.map((x) => (
				<Sequence key={x.a} from={x.a} durationInFrames={x.b - x.a} layout="none">
					<Destaque h={x} />
				</Sequence>
			))}
			{som ? <Audio src={staticFile('oferta/mix.wav')} /> : null}
		</AbsoluteFill>
	);
};

// Emenda com a VSL: o corte cai em 32:49,60, antes da legenda antiga aparecer.
// Estes 4 quadros terminam o chicote que começou na última cena da VSL.
export const ENT = 4;
const PI = [1.5, 1.15, 0.8, 0.42, 0.18, 0.06];
const Chegada: React.FC = () => {
	const f = useCurrentFrame();
	const q = CENAS[0];
	const p = PI[f] ?? 0;
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			{p ? (
				<svg width="0" height="0" style={{position: 'absolute'}}>
					<filter id="chegada" x="-10%" y="-10%" width="120%" height="120%">
						<feGaussianBlur stdDeviation={`${(64 * p).toFixed(1)} 0`} edgeMode="duplicate" />
					</filter>
				</svg>
			) : null}
			<AbsoluteFill style={{transform: `translateX(${13 * p}%) scale(${1 + 0.32 * p})`, filter: p ? `url(#chegada) brightness(${1 + 0.95 * p})` : undefined}}>
				<Freeze frame={0} active={f < ENT}>
					<Sequence from={f < ENT ? 0 : ENT} layout="none">
						<Miolo q={q} />
					</Sequence>
				</Freeze>
			</AbsoluteFill>
			<Legenda l={LEG[0]} y={CG.leg} />
		</AbsoluteFill>
	);
};

export const OfertaVSL: React.FC<{som?: boolean}> = ({som = true}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Sequence from={ENT} layout="none">
				<Oferta som={false} />
			</Sequence>
			{f < ENT + 6 ? <Chegada /> : null}
			{som ? <Audio src={staticFile('oferta/mix.wav')} /> : null}
		</AbsoluteFill>
	);
};
