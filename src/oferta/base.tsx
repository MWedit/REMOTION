import React from 'react';
import {Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const CG = {leg: 1222, cinza: '#ececec', verde: '#174f0f'};
export const cl = (v: number, i: number[], o: number[], e?: (x: number) => number) => interpolate(v, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const pop = (f: number, t: number, d = 7) => ({
	opacity: cl(f, [t, t + 4], [0, 1]),
	transform: `scale(${cl(f, [t, t + d], [0.6, 1], Easing.out(Easing.back(1.7)))})`,
});

// letreiro condensado pesado, igual ao dos destaques da VSL
export const A: React.FC<{s: number; cor: string; st?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({s, cor, st = 14, children, style}) => {
	const base: React.CSSProperties = {fontFamily: 'Anton', fontSize: s, lineHeight: 0.94, letterSpacing: '-0.035em', whiteSpace: 'nowrap', textAlign: 'center'};
	// a copia invisivel reserva a largura real depois da escala horizontal
	return (
		<div style={{position: 'relative', display: 'inline-block', height: s * 0.94, ...style}}>
			<div style={{...base, fontSize: s * 1.2, height: 0, visibility: 'hidden'}}>{children}</div>
			<div style={{position: 'absolute', left: '-50%', right: '-50%', top: 0, display: 'flex', justifyContent: 'center'}}>
				<div style={{...base, transform: 'scaleX(1.2)', color: cor, WebkitTextStroke: `${st}px #000`, paintOrder: 'stroke fill', textShadow: st ? `0 ${st * 0.35}px ${st * 0.7}px rgba(0,0,0,.75)` : undefined}}>{children}</div>
			</div>
		</div>
	);
};

export const PoteImg: React.FC<{h: number; style?: React.CSSProperties; sombra?: boolean}> = ({h, style, sombra = true}) => (
	<div style={{position: 'absolute', width: (h * 716) / 1318, height: h, ...style}}>
		{sombra ? <div style={{position: 'absolute', left: '-9%', right: '-9%', bottom: -h * 0.028, height: h * 0.075, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,.5) 0%, rgba(0,0,0,.22) 45%, rgba(0,0,0,0) 72%)'}} /> : null}
		<Img src={staticFile('oferta/g/pote.png')} style={{position: 'absolute', width: '100%', height: '100%', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.28))'}} />
	</div>
);

// leque de potes: o do meio na frente, igual ao kit da VSL. (cx, base) = centro e linha do chao
export const Leque: React.FC<{n: number; h: number; cx: number; base: number; t?: number; entra?: boolean}> = ({n, h, cx, base, t = 0, entra}) => {
	const f = useCurrentFrame();
	const w = (h * 716) / 1318;
	const L: [number, number, number][] =
		n === 1 ? [[0, 1, 0]] : n === 3 ? [[-0.7, 0.88, 1], [0.7, 0.88, 1], [0, 1, 0]] : [[-1.03, 0.82, 2], [1.03, 0.82, 2], [-0.55, 0.91, 1], [0.55, 0.91, 1], [0, 1, 0]];
	return (
		<>
			{L.map(([x, s, o], i) => {
				const p = entra ? cl(f, [t + o * 4, t + o * 4 + 9], [0, 1], Easing.out(Easing.cubic)) : 1;
				return <PoteImg key={i} h={h * s} style={{left: cx + x * w * p - (w * s) / 2, top: base - h * s - o * h * 0.012, opacity: entra ? cl(f, [t + o * 4, t + o * 4 + 5], [0, 1]) : 1}} />;
			})}
		</>
	);
};

export const Seta: React.FC<{y: number; s?: number; x?: number}> = ({y, s = 1, x = 540}) => {
	const f = useCurrentFrame();
	const d = Math.abs(Math.sin((f / 30) * Math.PI * 1.6)) * 26;
	return (
		<svg viewBox="0 0 120 130" style={{position: 'absolute', left: x - 60 * s, top: y + d, width: 120 * s, height: 130 * s, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.45))'}}>
			<path d="M40 6 H80 V62 H112 L60 122 L8 62 H40 Z" fill="#e01b1b" stroke="#fff" strokeWidth={7} strokeLinejoin="round" />
		</svg>
	);
};

export const Selo: React.FC<{t: string[]; cor: string; x: number; y: number; r?: number; s?: number; at?: number; rot?: number}> = ({t, cor, x, y, r = 92, s = 40, at = 6, rot = -10}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, ...pop(f, at)}}>
			<svg viewBox="-100 -100 200 200" style={{position: 'absolute', width: '100%', height: '100%', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.35))'}}>
				<polygon points={new Array(36).fill(0).map((_, i) => { const a = (i / 36) * Math.PI * 2; const q = i % 2 ? 88 : 99; return `${Math.cos(a) * q},${Math.sin(a) * q}`; }).join(' ')} fill={cor} />
				<circle r={78} fill="none" stroke="rgba(255,255,255,.8)" strokeWidth={3} />
			</svg>
			<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `rotate(${rot}deg)`}}>
				{t.map((q) => (
					<div key={q} style={{fontFamily: 'Anton', fontSize: s, lineHeight: 1.08, color: '#fff', letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>{q}</div>
				))}
			</div>
		</div>
	);
};

// livro em 3D feito com a capa
export const Livro3D: React.FC<{i: number; w: number; ry?: number; style?: React.CSSProperties}> = ({i, w, ry = -24, style}) => {
	const h = (w * 1152) / 864;
	const e = w * 0.1;
	return (
		<div style={{position: 'absolute', width: w, height: h, perspective: w * 3.4, ...style}}>
			<div style={{position: 'absolute', left: '-6%', right: '-14%', bottom: -h * 0.035, height: h * 0.09, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,.5) 0%, rgba(0,0,0,.2) 45%, rgba(0,0,0,0) 72%)'}} />
			<div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${ry}deg)`}}>
				<div style={{position: 'absolute', left: w - e / 2 - 1, top: h * 0.012, width: e, height: h * 0.976, background: 'repeating-linear-gradient(90deg,#fbf8ef 0 2px,#d9d3c3 2px 3px)', transform: `translateZ(${-e / 2}px) rotateY(90deg)`}} />
				<Img src={staticFile(`oferta/g/capa${i}.jpg`)} style={{position: 'absolute', width: w, height: h, borderRadius: '3px 6px 6px 3px'}} />
				<div style={{position: 'absolute', width: w, height: h, borderRadius: '3px 6px 6px 3px', background: 'linear-gradient(90deg, rgba(0,0,0,.28) 0%, rgba(255,255,255,.22) 2.2%, rgba(0,0,0,.12) 4.5%, rgba(255,255,255,0) 8%, rgba(255,255,255,.1) 60%, rgba(0,0,0,.08) 100%)'}} />
			</div>
		</div>
	);
};
