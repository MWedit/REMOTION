import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {CtaId, HookId, W, bodyIdx, words} from './words';

export const AG_FPS = 30;
const F = (s: number) => Math.round(s * AG_FPS);

const fh = delayRender('agulha-font');
new FontFace('AdMont', `url(${staticFile('fonts/montserrat-var.ttf')})`, {weight: '100 900'}).load().then((ff) => {
	document.fonts.add(ff);
	continueRender(fh);
});

// one hook+body take, then one closing take ("E tira a agulha..." + CTA); the cut sits under the knitting insert
const CUT: Record<HookId, number> = {H1: 40.0, H2: 39.4, H3: 39.27};
const CTA_FROM = 0.1;
const CTA_LEN: Record<CtaId, number> = {C1: 7.55, C2: 6.8, C3: 8.06};
const TAIL = 0.8;
const ctaT0 = (h: HookId) => CUT[h] - CTA_FROM;
export const agulhaDuration = (h: HookId, c: CtaId) => F(ctaT0(h) + CTA_LEN[c] + TAIL);

export type Ins = {at: number; len: number; el: React.ReactNode};
export const SHIFT = 560;
export const INS_H = 900;

const Clip: React.FC<{src: string; from?: number; pos?: string}> = ({src, from = 0, pos = '50% 50%'}) => (
	<OffthreadVideo src={staticFile(`agulha/i/${src}`)} muted startFrom={F(from)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
);

// still with the exact label (fingers cover the FDA seal and the flag) plus handheld drift
const BoxInHand: React.FC = () => {
	const t = useCurrentFrame() / AG_FPS;
	const x = Math.sin(t * 2.3) * 9 + Math.sin(t * 5.1 + 1) * 3;
	const y = Math.sin(t * 1.9 + 2) * 8 + Math.sin(t * 4.3) * 3;
	return <Img src={staticFile('agulha/caixa.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${x}px, ${y}px) rotate(${Math.sin(t * 1.7) * 0.5}deg) scale(1.04)`}} />;
};

// real box photo; box.png is cropped above the FDA seal / flag, so its bottom edge must stay below the panel
const BOX_W = 604;
export const BoxCard: React.FC<{}> = () => {
	const f = useCurrentFrame();
	const p = spring({frame: f, fps: AG_FPS, config: {damping: 18, stiffness: 120}, durationInFrames: 18});
	const rise = (1 - Math.min(1, p)) * 160;
	const sweep = interpolate(f, [8, 34], [-60, 160], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const src = staticFile('agulha/box.png');
	const mask = `url(${src})`;
	return (
		<AbsoluteFill>
			<Img src={staticFile('agulha/boxbg.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(255,240,210,0.35), rgba(40,20,5,0.35))'}} />
			<div style={{position: 'absolute', left: (1080 - BOX_W) / 2, top: 62 + rise, width: BOX_W}}>
				<Img src={src} style={{width: '100%', display: 'block', filter: 'drop-shadow(0 18px 26px rgba(30,15,0,0.55))'}} />
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: `linear-gradient(105deg, transparent ${sweep - 18}%, rgba(255,255,255,0.28) ${sweep}%, transparent ${sweep + 18}%)`,
						WebkitMaskImage: mask,
						WebkitMaskSize: '100% 100%',
					}}
				/>
			</div>
		</AbsoluteFill>
	);
};

// stand-in for the screen recording of the real article
const Article: React.FC = () => {
	const t = useCurrentFrame() / AG_FPS;
	const y = interpolate(t, [0.25, 1.7], [0, -1010], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)});
	const hl = interpolate(t, [1.8, 2.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const p: React.CSSProperties = {fontSize: 38, lineHeight: 1.42, color: '#3a3a3a', marginTop: 26, fontWeight: 500};
	return (
		<AbsoluteFill style={{background: '#fff', fontFamily: 'AdMont', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 80, right: 80, top: 60 + y}}>
				<div style={{fontSize: 28, fontWeight: 700, color: '#b4532a', letterSpacing: 2}}>MÃOS E ARTICULAÇÕES</div>
				<div style={{fontSize: 66, fontWeight: 900, color: '#191919', lineHeight: 1.1, marginTop: 16}}>Por que a mão acorda dura depois dos 50</div>
				<Img src={staticFile('agulha/artigo.jpg')} style={{width: '100%', height: 480, objectFit: 'cover', borderRadius: 14, marginTop: 30, display: 'block'}} />
				<div style={p}>O botão da camisa, a tampa do pote, a agulha de crochê. A mão avisa nas coisas pequenas do dia.</div>
				<div style={p}>Cada dedo tem suas dobradiças, e dentro delas tem cartilagem.</div>
				<div style={{fontSize: 74, fontWeight: 900, color: '#191919', lineHeight: 1.14, marginTop: 60}}>
					<span style={{background: 'linear-gradient(transparent 58%, #ffd95c 58%)', backgroundSize: `${hl * 100}% 100%`, backgroundRepeat: 'no-repeat'}}>O Truque da Dobradiça</span>
				</div>
				<div style={p}>Mão parada endurece mais. Por isso a rotina começa com movimento leve, todo dia, no seu ritmo.</div>
				<div style={p}>Separe cinco minutos de manhã, sente com a mão apoiada na mesa e comece devagar.</div>
				<div style={p}>Se o dedo estiver quente ou inchado, procure o médico antes.</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 330, background: 'linear-gradient(rgba(255,255,255,0), #fff 45%)'}} />
		</AbsoluteFill>
	);
};

const CTA_TXT: Record<CtaId, [string, string?]> = {
	C1: ['AMOSTRA GRÁTIS', 'FRETE R$ 19,90'],
	C2: ['QUIZ DE', '2 MINUTOS'],
	C3: ['PREÇO DE', 'LANÇAMENTO'],
};
const CTA_AT: Record<CtaId, number> = {C1: 4.0, C2: 3.68, C3: 4.5};

export const CtaLabel: React.FC<{c: CtaId}> = ({c}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f - 8, fps: AG_FPS, config: {damping: 15}});
	const bob = Math.sin(f / 5) * 11;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 34, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)`}}>
			<div style={{background: '#ffd21f', color: '#111', fontFamily: 'AdMont', fontWeight: 900, fontSize: 74, lineHeight: 1.05, padding: '18px 34px', borderRadius: 16, boxShadow: '0 10px 26px rgba(0,0,0,0.45)', textAlign: 'center'}}>
				{CTA_TXT[c].map((l) => (
					<div key={l}>{l}</div>
				))}
			</div>
			<svg style={{transform: `translateY(${bob}px)`}} width={130} height={169} viewBox="0 0 200 260">
				<path d="M100 20 L100 200 M40 145 L100 210 L160 145" stroke="#111" strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M100 20 L100 200 M40 145 L100 210 L160 145" stroke="#ffd21f" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
		</div>
	);
};

const CTA_EL: Record<CtaId, React.ReactNode> = {C1: <Article />, C2: <Clip src="quiz.mp4" pos="50% 0%" />, C3: <BoxCard />};

const inserts = (h: HookId, c: CtaId): Ins[] => {
	const b = (k: number) => bodyIdx(h, k) - 0.05;
	const end = ctaT0(h) + CTA_LEN[c] + TAIL;
	const ctaAt = ctaT0(h) + CTA_AT[c];
	return [
		{at: b(6) - 0.1, len: 1.45, el: <Clip src="botao.mp4" from={0.4} pos="50% 30%" />},
		{at: b(12), len: 1.8, el: <Clip src="pulseira.mp4" from={PULSEIRA_FROM} pos={PULSEIRA_POS} />},
		{at: b(21), len: 2.1, el: <Clip src="gaveta.mp4" from={GAVETA_FROM} pos={GAVETA_POS} />},
		{at: b(32), len: 1.75, el: <Clip src="rust.mp4" />},
		{at: b(38), len: 2.0, el: <Clip src="knee.mp4" />},
		{at: b(50) - 0.1, len: 2.4, el: <BoxInHand />},
		{at: CUT[h] - 0.05, len: 2.2, el: <Clip src="knit.mp4" from={0.5} />},
		{at: ctaAt, len: end + 1 - ctaAt, el: CTA_EL[c]},
	];
};
const PULSEIRA_FROM = 2.7;
const PULSEIRA_POS = '50% 62%';
const GAVETA_FROM = 1.0;
const GAVETA_POS = '50% 28%';

export const insAmt = (s: Ins, t: number) => {
	const v = interpolate(t, [s.at - 0.12, s.at + 0.08, s.at + s.len - 0.08, s.at + s.len + 0.12], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return v * v * (3 - 2 * v);
};
// 0..1 how much the split layout is active at time t
const splitAmt = (ins: Ins[], t: number) => {
	return Math.max(0, ...ins.map((s) => insAmt(s, t)));
};

// amt is the same value that pushes the speaker down, so the panel always covers the strip that opens above
export const InsertPanel: React.FC<{len: number; amt: number; children: React.ReactNode}> = ({len, amt, children}) => {
	const t = useCurrentFrame() / AG_FPS;
	const z = interpolate(t, [0, len], [1.04, 1.12]);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: INS_H, overflow: 'hidden', transform: `translateY(${-INS_H * (1 - amt)}px)`, boxShadow: '0 10px 30px rgba(0,0,0,0.5)', borderBottom: '4px solid rgba(255,255,255,0.9)'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, filter: 'contrast(1.04) saturate(0.95)'}}>{children}</AbsoluteFill>
		</div>
	);
};

// 2-3 word caption blocks; never end a block on a weak word, break at punctuation
const WEAK = /^(a|e|o|os|as|de|da|do|no|na|pra|pro|te|que|um|uma|ele|é|tem|vai|não|se|com|por|pela|sem|mas|dá|desse|essa|teu|tua|aí|cada|nem|sua|igual|ao|em)$/i;
export const blocks = (ws: W[]) => {
	const out: {text: string; a: number; b: number}[] = [];
	let i = 0;
	while (i < ws.length) {
		let n = 1;
		while (n < 3 && i + n < ws.length && !/[.,?!:]$/.test(ws[i + n - 1][0])) n++;
		// avoid a dangling single word right after (merge if the rest of the sentence is 1 word)
		while (n > 1 && WEAK.test(ws[i + n - 1][0]) && !/[.,?!:]$/.test(ws[i + n - 1][0])) n--;
		if (n === 1 && i + 1 < ws.length && WEAK.test(ws[i][0]) && !/[.,?!:]$/.test(ws[i][0])) n = Math.min(3, ws.length - i);
		if (n === 1 && i + 1 < ws.length && !/[.,?!:]$/.test(ws[i][0])) n = 2;
		const rest = ws.slice(i + n);
		const sentEnd = rest.findIndex((w) => /[.?!]$/.test(w[0]));
		if (sentEnd === 0 && n < 3 && !/[.?!]$/.test(ws[i + n - 1][0])) n++;
		const grp = ws.slice(i, i + n);
		out.push({text: grp.map((w) => w[0]).join(' '), a: grp[0][1], b: grp[grp.length - 1][2]});
		i += n;
	}
	return out;
};

export const Caption: React.FC<{text: string}> = ({text}) => {
	const f = useCurrentFrame();
	const s = interpolate(f, [0, 3], [0.9, 1], {extrapolateRight: 'clamp'});
	return (
		<div
			style={{
				fontFamily: 'AdMont',
				fontWeight: 800,
				fontSize: 76,
				color: '#fff',
				textAlign: 'center',
				lineHeight: 1.1,
				padding: '0 70px',
				transform: `scale(${s})`,
				textShadow: '0 4px 0 rgba(0,0,0,0.5), 0 0 18px rgba(0,0,0,0.8), 2px 2px 0 #000, -2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
			}}
		>
			{text.replace(/[.,:]$/g, '')}
		</div>
	);
};

const Headline: React.FC = () => {
	const f = useCurrentFrame();
	const p = spring({frame: f, fps: AG_FPS, config: {damping: 16}});
	const out = interpolate(f, [F(3.75), F(4.0)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: 150, textAlign: 'center', opacity: out * p, transform: `translateY(${(1 - p) * -30}px)`}}>
			<span
				style={{
					fontFamily: 'AdMont',
					fontWeight: 900,
					fontSize: 88,
					lineHeight: 1.12,
					color: '#111',
					background: '#fff',
					padding: '6px 18px',
					boxDecorationBreak: 'clone',
					WebkitBoxDecorationBreak: 'clone',
					borderRadius: 10,
				}}
			>
				SUA MÃO TÁ DURA DE MANHÃ?
			</span>
		</div>
	);
};


export const Agulha: React.FC<{hook: HookId; cta: CtaId}> = ({hook, cta}) => {
	const f = useCurrentFrame();
	const t = f / AG_FPS;
	const ins = inserts(hook, cta);
	const e = splitAmt(ins, t);
	// handheld selfie drift
	const sx = Math.sin(t * 1.3) * 7 + Math.sin(t * 3.1 + 1) * 3;
	const sy = Math.sin(t * 1.1 + 2) * 6 + Math.sin(t * 2.7) * 3;
	const rot = Math.sin(t * 0.9) * 0.5;
	const cut = F(CUT[hook]);
	const lastCta = F(CTA_LEN[cta]) - F(CTA_FROM) - 1;
	const off = ctaT0(hook);
	const ws: W[] = [...words(hook), ...words(cta).map(([w, a, b]): W => [w, a + off, b + off])];
	const caps = blocks(ws);
	const capTop = 1290 + e * 480;
	const ctaVid = <OffthreadVideo src={staticFile(`agulha/a/${cta.toLowerCase()}.mp4`)} startFrom={F(CTA_FROM)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `translateY(${e * SHIFT}px)`}}>
				<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg) scale(1.06)`}}>
					<Sequence durationInFrames={cut}>
						<OffthreadVideo src={staticFile(`agulha/a/${hook.toLowerCase()}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					</Sequence>
					<Sequence from={cut} durationInFrames={lastCta}>
						{ctaVid}
					</Sequence>
					<Sequence from={cut + lastCta}>
						<Freeze frame={lastCta}>{React.cloneElement(ctaVid, {muted: true})}</Freeze>
					</Sequence>
				</AbsoluteFill>
			</AbsoluteFill>
			{ins.map((s, k) => (
				<Sequence key={k} from={F(s.at - 0.12)} durationInFrames={F(s.len + 0.24) + 1}>
					<InsertPanel len={s.len + 0.24} amt={insAmt(s, t)}>{s.el}</InsertPanel>
				</Sequence>
			))}
			<Sequence from={F(off + CTA_AT[cta])}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: INS_H}}>
					<CtaLabel c={cta} />
				</div>
			</Sequence>
			<Sequence durationInFrames={F(4.0)}>
				<Headline />
			</Sequence>
			{caps.map((c, k) => {
				const next = k + 1 < caps.length ? caps[k + 1].a : c.b + 0.5;
				const end = Math.min(next, c.b + 0.4);
				return (
					<Sequence key={`c${k}`} from={F(c.a)} durationInFrames={Math.max(3, F(end) - F(c.a))}>
						<div style={{position: 'absolute', left: 0, right: 0, top: capTop}}>
							<Caption text={c.text} />
						</div>
					</Sequence>
				);
			})}
			<Audio src={staticFile('agulha/amb.mp3')} volume={0.7} />
			<Sequence from={F(bodyIdx(hook, 21) + 1.75)} durationInFrames={14}>
				<Audio src={staticFile('agulha/clack.mp3')} volume={0.22} />
			</Sequence>
		</AbsoluteFill>
	);
};
