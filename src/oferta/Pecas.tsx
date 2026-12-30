import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {A, CG, cl, Leque, Livro3D, pop, PoteImg, Selo, Seta} from './base';

type Q = {q: {f: number; d: number; [x: string]: any}};
const Fundo: React.FC<{branco?: boolean; children?: React.ReactNode}> = ({branco, children}) => (
	<AbsoluteFill style={{background: branco ? '#fff' : `radial-gradient(circle at 50% 45%, #f4f4f4 0%, ${CG.cinza} 60%, #dedede 100%)`, overflow: 'hidden'}}>{children}</AbsoluteFill>
);
const Lento: React.FC<{d: number; de?: number; ate?: number; children: React.ReactNode}> = ({d, de = 1, ate = 1.05, children}) => {
	const f = useCurrentFrame();
	return <AbsoluteFill style={{transform: `scale(${de + ((ate - de) * f) / d})`}}>{children}</AbsoluteFill>;
};
const Titulo: React.FC<{l1: string; l2: string; y: number; s1?: number; s2?: number; cor?: string; at?: number; vao?: number}> = ({l1, l2, y, s1 = 84, s2 = 116, cor = '#18a71a', at = 2, vao = 12}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div style={pop(f, at)}><A s={s1} cor="#fff" st={13}>{l1}</A></div>
			<div style={{...pop(f, at + 4), marginTop: vao}}><A s={s2} cor={cor} st={15}>{l2}</A></div>
		</div>
	);
};
// cabe na largura: estima pelo numero de letras
const cabe = (t: string, max: number, larg = 960) => Math.round(Math.min(max, larg / (t.length * 0.505)));
const seg = (q: {f: number}, t: number) => Math.round(t * 30) - q.f;

export const Pote: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const n = q.n1 as number;
	const h = n === 1 ? 1150 : n === 3 ? 780 : 615;
	const base = n === 1 ? 1262 : n === 3 ? 1130 : 1050;
	const z = q.z ?? 1;
	if (q.entra) {
		// revelacao: gira de leve, entra crescendo e passa um brilho no rotulo
		const p = cl(f, [0, 24], [0, 1], Easing.out(Easing.cubic));
		const w = (h * 716) / 1318;
		return (
			<Fundo>
				<AbsoluteFill style={{background: `radial-gradient(circle at 50% 48%, rgba(255,255,255,${0.95 * cl(f, [0, 14, 40], [1, 0.9, 0.4])}) 0%, rgba(255,255,255,0) 60%)`}} />
				<AbsoluteFill style={{perspective: 2400}}>
					<div style={{position: 'absolute', left: 540 - w / 2, top: base - h, width: w, height: h, transform: `scale(${0.62 + 0.38 * p + f * 0.0006}) rotateY(${(1 - p) * -58 + Math.sin(f / 28) * 5}deg)`, transformOrigin: '50% 60%'}}>
						<PoteImg h={h} />
						<div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${staticFile('oferta/g/pote.png')})`, WebkitMaskSize: '100% 100%', overflow: 'hidden'}}>
							<div style={{position: 'absolute', top: '-20%', bottom: '-20%', width: '34%', left: `${cl(f, [12, 46], [-60, 150])}%`, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.55), rgba(255,255,255,0))', transform: 'rotate(14deg)'}} />
						</div>
					</div>
				</AbsoluteFill>
			</Fundo>
		);
	}
	return (
		<Fundo>
			<Lento d={q.d} de={z} ate={z * 1.06}>
				<Leque n={n} h={h} cx={540} base={base} entra={n > 1} />
			</Lento>
		</Fundo>
	);
};

const JAR: [string, string, string, string][] = [['ukon', 'UKON', '(CÚRCUMA DE OKINAWA)', '#b86a00'], ['colageno', 'COLÁGENO', 'UC-II', '#8a6d3b'], ['magnesio', 'MAGNÉSIO', 'MALATO', '#3b6f7f'], ['glucosamina', 'GLUCOSAMINA', '', '#a8643c']];
export const Jarros: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const T = [q.t1, q.t2, q.t3, q.t4].map((t: number) => seg(q, t) - 3);
	const m = seg(q, q.tm);
	const j = cl(f, [m + 2, m + 20], [0, 1], Easing.inOut(Easing.cubic));
	const mix = (x: number, y: number, k: number) => x + (y - x) * k;
	const H = 560, W = (H * 461) / 909;
	return (
		<Fundo>
			{JAR.map(([n, a, b], i) => {
				if (f < T[i]) return null;
				// entra grande no centro e sobe para a fileira quando chega o proximo
				const g = i < 3 ? cl(f, [T[i + 1] - 3, T[i + 1] + 9], [0, 1], Easing.inOut(Easing.cubic)) : 0;
				const e = cl(f, [T[i], T[i] + 8], [0.5, 1], Easing.out(Easing.back(1.4)));
				const x = mix(mix(540, 185 + i * 355, g), 540, j), y = mix(mix(1118, 392, g), 960, j), k = mix(mix(1, 0.46, g), 0.4, j);
				const cur = b.startsWith('(');
				return (
					<div key={n} style={{position: 'absolute', left: x - W / 2, top: y - H, width: W, height: H, transform: `scale(${e * k * (g === 0 ? 1 + Math.min(0.04, Math.max(0, f - T[i]) * 0.0007) : 1)})`, transformOrigin: '50% 100%', opacity: Math.min(cl(f, [T[i], T[i] + 4], [0, 1]), cl(j, [0.72, 1], [1, 0]))}}>
						<div style={{position: 'absolute', left: '-10%', right: '-10%', bottom: -14, height: 40, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,.42), rgba(0,0,0,0) 70%)'}} />
						<Img src={staticFile(`oferta/g/${n}.png`)} style={{position: 'absolute', width: '100%', height: '100%'}} />
						<div style={{position: 'absolute', left: W / 2 - 540, width: 1080, bottom: H + 22, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - Math.min(1, j * 2.4)}}>
							<A s={g > 0 && !cur ? mix(118, 78, g) : 118} cor="#fff" st={15}>{cur || !b ? a : `${a} ${b}`}</A>
							{cur ? <div style={{marginTop: 12}}><A s={mix(74, 60, g)} cor="#ffd94a" st={11}>{b}</A></div> : null}
						</div>
					</div>
				);
			})}
			{j > 0.55 ? (
				<>
					<AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,${cl(f, [m + 12, m + 19, m + 34], [0, 0.95, 0])}) 0%, rgba(255,255,255,0) 62%)`}} />
					<PoteImg h={1050} style={{left: 540 - (1050 * 716) / 1318 / 2, top: 150, opacity: cl(f, [m + 13, m + 20], [0, 1]), transform: `scale(${cl(f, [m + 13, m + 26], [0.55, 1], Easing.out(Easing.back(1.3))) + Math.max(0, f - m - 26) * 0.0006})`, transformOrigin: '50% 80%'}} />
				</>
			) : null}
		</Fundo>
	);
};

export const Cal: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const c = 74, x0 = 520, y0 = 420;
	const v = cl(f, [14, q.d - 26], [0, 30]);
	return (
		<Fundo>
			<Lento d={q.d} ate={1.03}>
				<PoteImg h={800} style={{left: 45, top: 300}} />
				<div style={{position: 'absolute', left: x0, top: y0 - 120, width: c * 6 + 56, borderRadius: 22, background: '#fff', boxShadow: '0 16px 40px rgba(0,0,0,.25)', overflow: 'hidden', ...pop(f, 3)}}>
					<div style={{background: '#c2161c', height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 54, color: '#fff', letterSpacing: '-0.02em'}}>30 DIAS</div>
					<div style={{padding: 28, display: 'flex', flexWrap: 'wrap'}}>
						{new Array(30).fill(0).map((_, i) => (
							<div key={i} style={{width: c, height: c + 12, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont', fontWeight: 600, fontSize: 30, color: i < v ? '#9a9a9a' : '#333'}}>
								{i + 1}
								{i < v ? (
									<svg viewBox="0 0 40 40" style={{position: 'absolute', width: 58, height: 58, transform: `scale(${cl(v - i, [0, 1], [1.5, 1])})`}}>
										<path d="M7 22 L16 31 L34 10" fill="none" stroke="#18a71a" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
									</svg>
								) : null}
							</div>
						))}
					</div>
				</div>
			</Lento>
		</Fundo>
	);
};

export const Tempo: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const C: [number, number, string, string][] = [[150, 1, '1 POTE', '30 DIAS'], [455, 3, '3 POTES', '90 DIAS'], [838, 5, '5 POTES', '150 DIAS']];
	const alvo = q.ate === 3 ? 1 : 2;
	const xs = C.map((z) => z[0]);
	const l = q.ate === 3 ? cl(f, [4, 26], [xs[0], xs[1]], Easing.inOut(Easing.quad)) : cl(f, [2, 18], [xs[1], xs[2]], Easing.inOut(Easing.quad));
	return (
		<Fundo>
			<AbsoluteFill style={{transform: 'translateY(-190px)'}}>
			<div style={{position: 'absolute', left: 70, right: 70, top: 902, height: 16, borderRadius: 9, background: '#c9c9c9'}} />
			<div style={{position: 'absolute', left: 70, width: l - 70, top: 902, height: 16, borderRadius: 9, background: '#18a71a'}} />
			{C.map(([x, n, a, b], i) => {
				const on = l >= x - 2, foco = i === alvo;
				const t = q.ate === 3 ? 4 + i * 11 : 2;
				const s = foco ? cl(f, [t + 6, t + 16], [1, 1.12], Easing.out(Easing.back(2))) : 1;
				const h = n === 1 ? 285 : n === 3 ? 255 : 236;
				return (
					<div key={i} style={{position: 'absolute', left: x - 200, top: 380, width: 400, height: 760, opacity: on || i < alvo ? 1 : 0.32, filter: on || i < alvo ? undefined : 'grayscale(.8)'}}>
						<div style={{position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '50% 62%'}}><Leque n={n} h={h} cx={200} base={490} /></div>
						<div style={{position: 'absolute', left: 176, top: 505, width: 48, height: 48, borderRadius: 30, background: on ? '#18a71a' : '#c9c9c9', border: '8px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 8px rgba(0,0,0,.3)'}} />
						<div style={{position: 'absolute', left: 0, right: 0, top: 576, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<A s={foco ? 66 : 54} cor="#fff" st={11}>{a}</A>
							<div style={{marginTop: 9}}><A s={foco ? 60 : 46} cor={foco ? '#18a71a' : '#fff'} st={10}>{b}</A></div>
						</div>
					</div>
				);
			})}
			</AbsoluteFill>
		</Fundo>
	);
};

export const Kits3: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const s = 1 + 0.018 * Math.sin(f / 7);
	const C: [number, number, number, number, string][] = [[285, 1, 262, 668, '1 POTE'], [765, 3, 262, 668, '3 POTES']];
	return (
		<Fundo>
			{q.titulo ? <Titulo l1="3 OPÇÕES DE CARTILAX" l2="LOGO ABAIXO DESTE VÍDEO" y={62} s1={108} s2={92} at={6} vao={30} /> : <Titulo l1="ESCOLHA" l2="O SEU KIT" y={78} s1={92} s2={128} at={4} />}
			{C.map(([x, n, h, b, t], i) => (
				<div key={i} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1440, ...pop(f, 2 + i * 5), transformOrigin: `${x}px 560px`}}>
					<div style={{position: 'absolute', left: x - 222, top: 382, width: 444, height: 372, borderRadius: 28, background: '#fff', border: '3px solid #d5d5d5', boxSizing: 'border-box', boxShadow: '0 10px 26px rgba(0,0,0,.12)'}} />
					<Leque n={n} h={h} cx={x} base={b} />
					<div style={{position: 'absolute', left: x - 200, width: 400, top: 684, display: 'flex', justifyContent: 'center'}}><A s={56} cor="#fff" st={11}>{t}</A></div>
				</div>
			))}
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1440, ...pop(f, 12), transformOrigin: '540px 980px'}}>
				<div style={{position: 'absolute', left: 63, top: 778, width: 954, height: 374, borderRadius: 32, background: '#fff', border: '10px solid #18a71a', boxSizing: 'border-box', boxShadow: '0 14px 44px rgba(24,167,26,.5)', transform: `scale(${s})`}} />
				<Leque n={5} h={300 * s} cx={352} base={1122} />
				<div style={{position: 'absolute', left: 600, width: 400, top: 852, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<A s={104} cor="#18a71a" st={14}>5 POTES</A>
					<div style={{marginTop: 30, padding: '4px 26px 8px', borderRadius: 13, background: '#c2161c', boxShadow: '0 8px 18px rgba(0,0,0,.3)', fontFamily: 'Anton', fontSize: 47, color: '#fff', whiteSpace: 'nowrap'}}>MAIS VANTAJOSO</div>
				</div>
			</div>
			<Seta y={1284} s={0.86} />
		</Fundo>
	);
};

export const Kit: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const n = q.n1 as number;
	const h = n === 1 ? 740 : n === 3 ? 660 : 585;
	return (
		<Fundo>
			<Lento d={q.d} ate={1.035}><Leque n={n} h={h} cx={540} base={n === 1 ? 1132 : 1105} entra /></Lento>
			<Titulo l1={q.nome} l2={q.sub} y={120} s1={128} s2={82} at={3} />
			{q.top ? (
				<div style={{position: 'absolute', left: 300, top: 352, width: 480, height: 86, borderRadius: 14, background: '#c2161c', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(0,0,0,.3)', ...pop(f, 14)}}>
					<div style={{fontFamily: 'Anton', fontSize: 56, color: '#fff'}}>MAIS VANTAJOSO</div>
				</div>
			) : null}
			{q.frete ? <Selo t={['FRETE', 'GRÁTIS']} cor="#18a71a" x={945} y={n === 5 ? 1010 : 560} r={102} s={46} at={18} /> : null}
			{q.seta ? <Seta y={1290} s={0.86} /> : null}
		</Fundo>
	);
};

export const Cards: React.FC = () => {
	const f = useCurrentFrame();
	const cor = ['#dcd900', '#e8590c', '#1769d1', '#d3007a', '#f4f4f4'][Math.floor(f / 16) % 5];
	return <AbsoluteFill style={{background: cor}} />;
};

const Colecao: React.FC<{ate: number; novo: number}> = ({ate, novo}) => {
	const f = useCurrentFrame();
	return (
		<>
			<Leque n={5} h={118} cx={150} base={1412} />
			{new Array(ate).fill(0).map((_, k) => (
				<div key={k} style={{position: 'absolute', left: 318 + k * 142, top: 1290, width: 96, height: 128, borderRadius: 5, overflow: 'hidden', boxShadow: '0 5px 12px rgba(0,0,0,.4)', ...(k + 1 === novo ? pop(f, 22) : {})}}>
					<Img src={staticFile(`oferta/g/capa${k + 1}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			))}
		</>
	);
};

const TIT = [[], ['SUPERE A DOR'], ['OS 10 ALIMENTOS', 'SUPER INFLAMATÓRIOS'], ['OS 7 SEGREDOS DA', 'LONGEVIDADE JAPONESA'], ['OS 5 MINUTOS DA MANHÃ'], ['O CARDÁPIO DE OKINAWA', 'EM 30 DIAS']];
export const Livro: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const i = q.i as number;
	const p = cl(f, [0, 14], [0, 1], Easing.out(Easing.back(1.2)));
	const W = TIT[i].length > 1 ? 498 : 545;
	return (
		<Fundo>
			<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 48%, rgba(255,226,140,.55) 0%, rgba(255,226,140,0) 52%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 78, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={pop(f, 3)}><A s={82} cor="#fff" st={13}>{`${i}º PRESENTE`}</A></div>
				{TIT[i].map((t, k) => (
					<div key={t} style={{...pop(f, 8 + k * 3), marginTop: k ? 8 : 14}}><A s={TIT[i].length > 1 ? 82 : cabe(t, 116)} cor="#18a71a" st={13}>{t}</A></div>
				))}
			</div>
			<Livro3D i={i} w={W} ry={-24 + (1 - p) * -60 + Math.sin(f / 34) * 3} style={{left: 540 - W / 2 - 12, top: TIT[i].length > 1 ? 424 : 366, transform: `scale(${0.6 + 0.4 * p + f * 0.0004})`, opacity: cl(f, [0, 4], [0, 1])}} />
			<Colecao ate={i} novo={i} />
		</Fundo>
	);
};

export const Par: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const tb = seg(q, q.tb);
	const Lado: React.FC<{i: number; x: number; t: number; l1: string; l2: string; cor: string}> = ({i, x, t, l1, l2, cor}) => (
		<div style={{position: 'absolute', left: x - 270, width: 540, top: 0, height: 1440, ...pop(f, t)}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<A s={70} cor="#fff" st={12}>{l1}</A>
				<div style={{marginTop: 11}}><A s={100} cor={cor} st={13}>{l2}</A></div>
			</div>
			<Livro3D i={i} w={385} ry={-18} style={{left: 70, top: 520}} />
		</div>
	);
	return (
		<Fundo>
			<Lado i={2} x={276} t={1} l1="O QUE TIRAR" l2="DO PRATO" cor="#b81016" />
			{f >= tb - 2 ? <Lado i={5} x={806} t={tb - 2} l1="O QUE" l2="COLOCAR" cor="#18a71a" /> : null}
		</Fundo>
	);
};

export const Pilha: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const n = q.n1 as number, L = q.livros as number[], ts = (q.ts as number[]).map((t) => seg(q, t));
	return (
		<Fundo>
			<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 60%, rgba(255,226,140,.45) 0%, rgba(255,226,140,0) 55%)'}} />
			{q.nome ? <Titulo l1={q.nome} l2={q.sub} y={72} s1={96} s2={92} /> : null}
			{L.length === 1 ? (
				<>
					<Leque n={3} h={505} cx={342} base={1090} entra />
					<div style={{position: 'absolute', left: 0, top: 0, ...pop(f, ts[0]), transformOrigin: '800px 900px'}}><Livro3D i={L[0]} w={345} ry={-22} style={{left: 668, top: 625}} /></div>
				</>
			) : n ? (
				<>
					<Leque n={n} h={430} cx={540} base={770} entra />
					{L.map((i, k) => (
						<div key={i} style={{position: 'absolute', left: 0, top: 0, ...pop(f, ts[k]), transformOrigin: `${120 + k * 210}px 1000px`}}><Livro3D i={i} w={205} ry={-16} style={{left: 12 + k * 211, top: 868}} /></div>
					))}
				</>
			) : (
				L.map((i, k) => <Livro3D key={i} i={i} w={310} ry={-16} style={{left: k < 3 ? 40 + k * 345 : 212 + (k - 3) * 345, top: k < 3 ? 170 : 640}} />)
			)}
		</Fundo>
	);
};

// prateleira real esvaziando: foto cheia recortada por pote sobre a foto vazia
const PX = [79, 198.5, 315.5, 432, 549, 665, 786];
export const Estoque: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const k = 1.25;
	const ordem = [3, 8, 0, 10, 5, 6, 2, 11, 9, 1];
	const passo = (q.d - 12) / ordem.length;
	return (
		<AbsoluteFill style={{background: '#777', overflow: 'hidden'}}>
			<Lento d={q.d} de={1} ate={1.05}>
				<Img src={staticFile('oferta/g/vazio.jpg')} style={{position: 'absolute', width: 1080, height: 1440}} />
				{new Array(12).fill(0).map((_, i) => {
					const col = i % 6, lin = Math.floor(i / 6), y0 = lin ? 716 : 338, y1 = lin ? 972 : 573;
					const s = ordem.indexOf(i);
					const o = s < 0 ? 1 : cl(f, [6 + s * passo, 9 + s * passo], [1, 0]);
					if (o === 0) return null;
					return (
						<div key={i} style={{position: 'absolute', left: PX[col] * k, top: y0 * k, width: (PX[col + 1] - PX[col]) * k, height: (y1 - y0) * k, overflow: 'hidden', opacity: o}}>
							<Img src={staticFile('oferta/g/estoque.jpg')} style={{position: 'absolute', width: 1080, height: 1440, maxWidth: 'none', left: -PX[col] * k, top: -y0 * k}} />
						</div>
					);
				})}
			</Lento>
		</AbsoluteFill>
	);
};

export const Botao: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const t = seg(q, q.ts);
	const pisca = 1 + 0.05 * Math.sin(f / 2.6);
	const C: [number, number, string][] = [[1, 250, '1 POTE'], [3, 236, '3 POTES'], [5, 210, '5 POTES']];
	return (
		<Fundo branco>
			{C.map(([n, h, a], i) => {
				const some = cl(f, [t + i * 5, t + i * 5 + 5], [1, 0]);
				return (
					<div key={i} style={{position: 'absolute', left: 60, right: 60, top: 110 + i * 350, height: 320, borderRadius: 26, background: '#f6f6f6', border: '3px solid #dadada', boxSizing: 'border-box'}}>
						<Leque n={n} h={h} cx={225} base={285} />
						<div style={{position: 'absolute', left: 470, top: 48, width: 440, display: 'flex', justifyContent: 'center'}}><A s={70} cor="#fff" st={12}>{a}</A></div>
						<div style={{position: 'absolute', left: 478, top: 162, width: 424, height: 108, borderRadius: 18, border: '4px dashed #c4c4c4', boxSizing: 'border-box', opacity: 1 - some}} />
						<div style={{position: 'absolute', left: 478, top: 162, width: 424, height: 108, borderRadius: 18, background: '#18a71a', boxShadow: '0 8px 20px rgba(24,167,26,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 42, color: '#fff', opacity: some * (f < t && Math.floor(f / 5) % 2 ? 0.72 : 1), transform: `scale(${(f < t ? pisca : 1) * (0.7 + 0.3 * some)})`}}>COMPRAR</div>
					</div>
				);
			})}
		</Fundo>
	);
};

const T: React.CSSProperties = {fontFamily: 'Mont', color: '#222', letterSpacing: '-0.02em'};
export const Fone: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const t1 = seg(q, q.t1), t2 = seg(q, q.t2), t3 = seg(q, q.t3);
	const y = cl(f, [20, 70], [0, -120], Easing.inOut(Easing.quad)) + cl(f, [t1 - 12, t1 + 10], [0, -500], Easing.inOut(Easing.cubic)) + cl(f, [t2 - 12, t2 + 8], [0, -470], Easing.inOut(Easing.cubic));
	const K: [number, string, string, string][] = [[5, 'Kit Prime · 5 potes', 'R$ 397,00', 'ou 12x de R$ 39,86 · frete grátis'], [3, 'Kit Econômico · 3 potes', 'R$ 299,00', 'ou 8x de R$ 42,58 · frete grátis'], [1, 'Kit Básico · 1 pote', '4x de R$ 57,56', '+ frete R$ 15,00']];
	const parc = f >= t3;
	return (
		<Fundo branco>
			<Lento d={q.d} ate={1.04}>
				<div style={{position: 'absolute', left: 205, top: 40, width: 670, height: 1340, borderRadius: 88, background: '#141414', boxShadow: '0 30px 70px rgba(0,0,0,.35)'}}>
					<div style={{position: 'absolute', inset: 18, borderRadius: 72, overflow: 'hidden', background: '#f3f4f6'}}>
						<div style={{position: 'absolute', left: 0, right: 0, top: y}}>
							<div style={{background: '#0a1440', height: 210, paddingTop: 70, boxSizing: 'border-box', textAlign: 'center'}}>
								<div style={{fontFamily: 'Mont', fontWeight: 800, fontSize: 54, color: '#5fd6f5', letterSpacing: '-0.03em'}}>Cartilax</div>
								<div style={{fontFamily: 'Mont', fontWeight: 600, fontSize: 25, color: '#fff'}}>🔒 Pagamento seguro</div>
							</div>
							<div style={{padding: 26}}>
								<div style={{...T, fontWeight: 800, fontSize: 33, marginBottom: 16}}>1. Escolha o seu kit</div>
								{K.map(([n, a, b, c], i) => (
									<div key={n} style={{position: 'relative', height: 172, marginBottom: 16, borderRadius: 20, background: '#fff', border: i === 0 ? '5px solid #18a71a' : '3px solid #ddd', boxSizing: 'border-box'}}>
										<Leque n={n} h={n === 5 ? 106 : 130} cx={112} base={148} />
										<div style={{position: 'absolute', left: 226, top: 24}}>
											<div style={{...T, fontWeight: 700, fontSize: 25}}>{a}</div>
											<div style={{...T, fontWeight: 800, fontSize: 38, color: '#128114', margin: '2px 0'}}>{b}</div>
											<div style={{...T, fontWeight: 500, fontSize: 20, color: '#666'}}>{c}</div>
										</div>
									</div>
								))}
								<div style={{...T, fontWeight: 800, fontSize: 33, margin: '34px 0 16px'}}>2. Os seus dados</div>
								{['Nome completo', 'E-mail', 'Telefone', 'Endereço de entrega'].map((a, i) => {
									const p = cl(f, [t1 + 8 + i * 7, t1 + 15 + i * 7], [0, 1]);
									return (
										<div key={a} style={{height: 82, borderRadius: 14, background: '#fff', border: `3px solid ${p > 0 ? '#18a71a' : '#ddd'}`, marginBottom: 14, display: 'flex', alignItems: 'center', padding: '0 22px', boxSizing: 'border-box'}}>
											<div style={{...T, fontWeight: 500, fontSize: 25, color: p > 0 ? '#444' : '#999', width: 270}}>{a}</div>
											<div style={{height: 16, width: 210 * p, borderRadius: 8, background: '#c9d2dc'}} />
										</div>
									);
								})}
								<div style={{...T, fontWeight: 800, fontSize: 33, margin: '34px 0 16px'}}>3. Pagamento</div>
								{[['À vista', 'R$ 397,00'], ['Parcelado no cartão', '12x de R$ 39,86']].map(([a, b], i) => {
									const on = f >= t2 && (i === 1) === parc;
									return (
										<div key={a} style={{height: 112, borderRadius: 18, background: on ? '#ecf9ec' : '#fff', border: `${on ? 5 : 3}px solid ${on ? '#18a71a' : '#ddd'}`, marginBottom: 14, display: 'flex', alignItems: 'center', padding: '0 24px', boxSizing: 'border-box'}}>
											<div style={{width: 34, height: 34, borderRadius: 20, border: '4px solid ' + (on ? '#18a71a' : '#bbb'), background: on ? 'radial-gradient(circle,#18a71a 45%,#fff 50%)' : '#fff', marginRight: 20}} />
											<div>
												<div style={{...T, fontWeight: 700, fontSize: 28}}>{a}</div>
												<div style={{...T, fontWeight: 600, fontSize: 25, color: '#128114'}}>{b}</div>
											</div>
										</div>
									);
								})}
								<div style={{height: 112, marginTop: 26, borderRadius: 18, background: '#18a71a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 34, color: '#fff'}}>FINALIZAR PEDIDO</div>
								<div style={{height: 420}} />
							</div>
						</div>
						<div style={{position: 'absolute', left: 220, top: 14, width: 194, height: 38, borderRadius: 22, background: '#141414'}} />
					</div>
				</div>
			</Lento>
		</Fundo>
	);
};

export const Rastreio: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const P = ['Pedido confirmado', 'Saiu do nosso estoque', 'A caminho da sua cidade', 'Entregue na sua porta'];
	return (
		<Fundo branco>
			<Lento d={q.d} ate={1.03}>
				<div style={{position: 'absolute', left: 110, right: 110, top: 190, height: 900, borderRadius: 34, background: '#fff', boxShadow: '0 20px 60px rgba(0,0,0,.22)', overflow: 'hidden'}}>
					<div style={{height: 178, background: CG.verde, color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 48px'}}>
						<div style={{fontFamily: 'Mont', fontWeight: 800, fontSize: 46, letterSpacing: '-0.02em'}}>Rastreio do pedido</div>
						<div style={{fontFamily: 'Mont', fontWeight: 500, fontSize: 28, opacity: 0.85}}>Código: •• ••• ••• •••</div>
					</div>
					{P.map((a, i) => {
						const t = 4 + i * Math.max(7, (q.d - 22) / 4), on = f >= t;
						return (
							<div key={a} style={{position: 'absolute', left: 58, top: 246 + i * 158, display: 'flex', alignItems: 'center'}}>
								{i < 3 ? <div style={{position: 'absolute', left: 32, top: 66, width: 8, height: 94, background: f >= t + 6 ? '#18a71a' : '#dcdcdc'}} /> : null}
								<div style={{width: 72, height: 72, borderRadius: 40, background: on ? '#18a71a' : '#dcdcdc', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? cl(f, [t, t + 6], [1.3, 1]) : 1})`}}>
									<svg viewBox="0 0 40 40" width={46}><path d="M8 21 L17 30 L33 11" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
								</div>
								<div style={{...T, fontWeight: 700, fontSize: 42, marginLeft: 34, color: on ? '#1c1c1c' : '#a8a8a8', whiteSpace: 'nowrap'}}>{a}</div>
							</div>
						);
					})}
				</div>
			</Lento>
		</Fundo>
	);
};

export const Garantia: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const n = q.n1 ?? 1;
	return (
		<Fundo branco>
			<Lento d={q.d} ate={1.05}>
				<Leque n={n} h={n === 1 ? 920 : 610} cx={n === 1 ? 470 : 540} base={n === 1 ? 1150 : 1090} />
				<div style={{position: 'absolute', left: n === 1 ? 585 : 660, top: n === 1 ? 70 : 130, width: 410, height: 410, ...pop(f, 5, 10)}}>
					<Img src={staticFile('oferta/g/selo.png')} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 12px 20px rgba(0,0,0,.35))'}} />
				</div>
			</Lento>
		</Fundo>
	);
};

// os dois campos ficam em branco de proposito: falta receber o WhatsApp e o e-mail do suporte
export const Suporte: React.FC<{whats?: string; email?: string}> = ({whats = '', email = ''}) => {
	const f = useCurrentFrame();
	const L: [string, string, string, React.ReactNode][] = [
		['WhatsApp', whats, '#1faf52', <path key="a" d="M20 5a15 15 0 0 0-12.9 22.6L5 35l7.6-2A15 15 0 1 0 20 5Zm-5.6 7.8c.4 0 .8 0 1.1.7l1.3 3c.1.3 0 .7-.2 1l-1.2 1.4c1.3 2.5 3.200 4 5.800 5.100l1.500-1.800c.3-.3.6-.4 1-.2l3 1.500c.5.2.6.6.5 1-.3 2-2 3.200-3.900 3.200-5.500 0-12.200-6.300-12.200-12 0-1.700 1.400-3 3.300-2.900Z" fill="#fff" />],
		['E-mail', email, '#1769d1', <path key="b" d="M5 10h30v20H5z M5 11l15 11 15-11" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinejoin="round" />],
	];
	return (
		<Fundo branco>
			<Titulo l1="FALE COM O" l2="NOSSO SUPORTE" y={170} s1={84} s2={116} />
			{L.map(([a, v, cor, ic], i) => (
				<div key={a} style={{position: 'absolute', left: 90, right: 90, top: 540 + i * 270, height: 225, borderRadius: 34, background: '#fff', boxShadow: '0 12px 40px rgba(0,0,0,.2)', ...pop(f, 7 + i * 6)}}>
					<div style={{position: 'absolute', left: 36, top: 42, width: 140, height: 140, borderRadius: 34, background: cor, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg viewBox="0 0 40 40" width={96}>{ic}</svg></div>
					<div style={{position: 'absolute', left: 212, top: 34, ...T, fontWeight: 800, fontSize: 44}}>{a}</div>
					<div style={{position: 'absolute', left: 212, right: 36, top: 102, height: 84, borderRadius: 16, background: '#f1f3f5', border: '2px solid #dfe3e7', display: 'flex', alignItems: 'center', padding: '0 24px', ...T, fontWeight: 700, fontSize: 40}}>{v}</div>
				</div>
			))}
		</Fundo>
	);
};

export const Split: React.FC<Q> = ({q}) => {
	const f = useCurrentFrame();
	const Lado: React.FC<{l: [string, number, number][]; g?: boolean}> = ({l, g}) => {
		let t = 0;
		return (
			<>
				{l.map(([n, o, d], i) => {
					const a = Math.round(t * 30);
					t += d;
					const b = i === l.length - 1 ? q.d - a : Math.round(d * 30);
					return (
						<Sequence key={n} from={a} durationInFrames={Math.max(1, b)} layout="none">
							<OffthreadVideo muted src={staticFile(`oferta/b/${n}.mp4`)} startFrom={Math.round((o + 0.03) * 30)} playbackRate={n === 'sofa2' ? 0.95 : 1} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: g ? 'grayscale(1) brightness(.72) contrast(1.05)' : 'saturate(1.18) brightness(1.05)'}} />
						</Sequence>
					);
				})}
			</>
		);
	};
	const ab = cl(f, [0, 12], [0, 1], Easing.out(Easing.cubic));
	return (
		<AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 534, height: 1440, overflow: 'hidden', transform: `translateX(${-(1 - ab) * 100}%)`}}><Lado l={q.e} g /></div>
			<div style={{position: 'absolute', left: 546, top: 0, width: 534, height: 1440, overflow: 'hidden', transform: `translateX(${(1 - ab) * 100}%)`}}><Lado l={q.d2 ?? q.dd} /></div>
			<div style={{position: 'absolute', left: 0, width: 534, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, 10)}}><A s={86} cor="#fff" st={14}>CAMINHO</A><div style={{marginTop: 10}}><A s={190} cor="#b81016" st={17}>1</A></div></div>
			<div style={{position: 'absolute', left: 546, width: 534, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, 16)}}><A s={86} cor="#fff" st={14}>CAMINHO</A><div style={{marginTop: 10}}><A s={190} cor="#18a71a" st={17}>2</A></div></div>
			<div style={{position: 'absolute', left: 0, top: 0, ...pop(f, 24), transformOrigin: '813px 1100px'}}><Leque n={5} h={285} cx={813} base={1150} /></div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- por cima das cenas
export const Conta: React.FC<{it: [string, number][]; o: number}> = ({it, o}) => {
	const f = useCurrentFrame();
	const n = it.filter(([, t]) => f >= t - 2).length;
	return (
		<div style={{position: 'absolute', left: 190, top: 190, width: 700, opacity: o, transform: `translateY(${(1 - o) * 60}px) rotate(-1.4deg)`}}>
			<div style={{background: '#fffef8', borderRadius: 8, boxShadow: '0 22px 60px rgba(0,0,0,.55)', padding: '40px 48px 26px', minHeight: 860, boxSizing: 'border-box', clipPath: `polygon(0 0,100% 0,${new Array(29).fill(0).map((_, i) => `${100 - (i * 100) / 28}% ${i % 2 ? 100 : 98.2}%`).join(',')})`}}>
				<div style={{display: 'flex', justifyContent: 'center', height: 92, borderBottom: '5px dashed #b9b4a4'}}><A s={74} cor="#1a1a1a" st={0} style={{filter: 'none'}}>FAÇA AS CONTAS</A></div>
				{it.map(([a, t], i) => (
					<div key={a} style={{height: 112, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #e4dfd0', opacity: f >= t - 2 ? 1 : 0, transform: `translateX(${cl(f, [t - 2, t + 5], [-46, 0], Easing.out(Easing.cubic))}px)`, background: i === n - 1 ? 'rgba(255,221,64,.42)' : undefined, padding: '0 10px'}}>
						<div style={{fontFamily: 'Mont', fontWeight: 800, fontSize: 46, color: '#1c1c1c', letterSpacing: '-0.03em'}}>{a}</div>
						<div style={{fontFamily: 'Mont', fontWeight: 800, fontSize: 46, color: '#b81016', letterSpacing: '-0.02em'}}>+ R$</div>
					</div>
				))}
			</div>
		</div>
	);
};

export const Final: React.FC<{f: number; d: number}> = ({f}) => {
	const p = cl(f, [0, 12], [0, 1], Easing.out(Easing.back(1.2)));
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 48%, rgba(0,0,0,.72) 78%, rgba(0,0,0,.86) 100%)', opacity: Math.min(1, p)}} />
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1440, transform: `translateY(${(1 - p) * 500}px)`}}>
				<Leque n={5} h={282} cx={540} base={1118} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(f, 9)}}>
				<A s={70} cor="#fff" st={12}>CLIQUE NO BOTÃO ABAIXO</A>
				<div style={{marginTop: 12}}><A s={78} cor="#18a71a" st={12}>E ESCOLHA O SEU KIT</A></div>
			</div>
			<Seta y={1306} s={0.8} />
		</AbsoluteFill>
	);
};
