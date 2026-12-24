import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {HOOK_WORDS, W, bodyIdx, words} from './words';

export const AD11_FPS = 30;
const F = (s: number) => Math.round(s * AD11_FPS);

const fh = delayRender('ad11-font');
new FontFace('AdMont', `url(${staticFile('fonts/montserrat-var.ttf')})`, {weight: '100 900'}).load().then((ff) => {
	document.fonts.add(ff);
	continueRender(fh);
});

type HookId = 'H206' | 'H207' | 'H208';
const LEN: Record<HookId, number> = {H206: 40.52, H207: 40.52, H208: 39.14};
const TAIL = 1.6;
export const ad11Duration = (h: HookId) => F(LEN[h] + TAIL);

// set true once the orthopedist insert is in public/ad11/i/i6.mp4
const I6_READY = true;

type Ins = {at: number; len: number; el: React.ReactNode};
const SHIFT = 560;
const INS_H = 900;

const Clip: React.FC<{src: string; from?: number}> = ({src, from = 0.3}) => (
	<OffthreadVideo src={staticFile(src)} muted startFrom={F(from)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
);

// real box photo; box.png is cropped above the FDA seal / flag, so its bottom edge must stay below the panel
const BOX_W = 604;
const BoxCard: React.FC<{arrow?: boolean}> = ({arrow}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f, fps: AD11_FPS, config: {damping: 18, stiffness: 120}, durationInFrames: 18});
	const rise = (1 - Math.min(1, p)) * 160;
	const sweep = interpolate(f, [8, 34], [-60, 160], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const bob = Math.sin(f / 5) * 12;
	const src = staticFile('ad11/box.png');
	const mask = `url(${src})`;
	return (
		<AbsoluteFill>
			<Img src={staticFile('ad11/boxbg.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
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
			{arrow ? (
				<svg style={{position: 'absolute', right: 70, bottom: 70 - bob}} width={140} height={182} viewBox="0 0 200 260">
					<path d="M100 20 L100 200 M40 145 L100 210 L160 145" stroke="#ffd21f" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.6))'}} />
				</svg>
			) : null}
		</AbsoluteFill>
	);
};

const inserts = (h: HookId): Ins[] => {
	const b = (k: number) => bodyIdx(h, k);
	const list: Ins[] = [
		{at: b(0) - 0.05, len: 1.45, el: <Clip src="ad11/i/i1.mp4" from={0.4} />},
		{at: b(6) - 0.05, len: 1.25, el: <Clip src="ad11/i/i2.mp4" from={1.5} />},
		{at: b(10) - 0.05, len: 1.5, el: <Clip src="ad11/i/i3.mp4" from={0.5} />},
		{at: b(21) - 0.05, len: 1.8, el: <Clip src="ad11/i/i4.mp4" from={1.0} />},
		{at: b(25) - 0.05, len: 2.0, el: <Clip src="ad11/i/i5.mp4" from={0.8} />},
		{at: b(51) - 0.1, len: 2.0, el: <BoxCard />},
		{at: b(76) - 0.1, len: LEN[h] + TAIL + 1 - (b(76) - 0.1), el: <BoxCard arrow />},
	];
	if (I6_READY) list.splice(5, 0, {at: b(42) - 0.05, len: 1.4, el: <Clip src="ad11/i/i6.mp4" from={0.8} />});
	return list;
};

// 0..1 how much the split layout is active at time t
const splitAmt = (ins: Ins[], t: number) => {
	let v = 0;
	for (const s of ins) {
		const a = interpolate(t, [s.at - 0.12, s.at + 0.08, s.at + s.len - 0.08, s.at + s.len + 0.12], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		v = Math.max(v, a);
	}
	return v;
};

const InsertPanel: React.FC<{len: number; children: React.ReactNode}> = ({len, children}) => {
	const f = useCurrentFrame();
	const t = f / AD11_FPS;
	const inn = interpolate(t, [0, 0.15], [-INS_H, 0], {extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3)});
	const out = interpolate(t, [len - 0.15, len], [0, -INS_H], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const z = interpolate(t, [0, len], [1.04, 1.12]);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: INS_H, overflow: 'hidden', transform: `translateY(${inn + out}px)`, boxShadow: '0 10px 30px rgba(0,0,0,0.5)', borderBottom: '4px solid rgba(255,255,255,0.9)'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, filter: 'contrast(1.04) saturate(0.95)'}}>{children}</AbsoluteFill>
		</div>
	);
};

// 2-3 word caption blocks; never end a block on a weak word, break at punctuation
const WEAK = /^(a|e|o|os|as|de|da|do|no|na|pra|pro|te|que|um|uma|ele|é|tem|vai|não|se|com|por|pela|sem|mas|dá|desse|essa|teu|tua)$/i;
const blocks = (ws: W[]) => {
	const out: {text: string; a: number; b: number}[] = [];
	let i = 0;
	while (i < ws.length) {
		let n = 1;
		while (n < 3 && i + n < ws.length && !/[.,?!:]$/.test(ws[i + n - 1][0])) n++;
		// avoid a dangling single word right after (merge if the rest of the sentence is 1 word)
		while (n > 1 && WEAK.test(ws[i + n - 1][0]) && !/[.,?!:]$/.test(ws[i + n - 1][0])) n--;
		if (n === 1 && i + 1 < ws.length && WEAK.test(ws[i][0]) && !/[.,?!:]$/.test(ws[i][0])) n = Math.min(3, ws.length - i);
		const rest = ws.slice(i + n);
		const sentEnd = rest.findIndex((w) => /[.?!]$/.test(w[0]));
		if (sentEnd === 0 && n < 3 && !/[.?!]$/.test(ws[i + n - 1][0])) n++;
		const grp = ws.slice(i, i + n);
		out.push({text: grp.map((w) => w[0]).join(' '), a: grp[0][1], b: grp[grp.length - 1][2]});
		i += n;
	}
	return out;
};

const Caption: React.FC<{text: string}> = ({text}) => {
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
	const p = spring({frame: f, fps: AD11_FPS, config: {damping: 16}});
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
				O JOELHO TE TIROU DO JOGO?
			</span>
		</div>
	);
};

export const AD11: React.FC<{hook: HookId}> = ({hook}) => {
	const f = useCurrentFrame();
	const t = f / AD11_FPS;
	const ins = inserts(hook);
	const sp = splitAmt(ins, t);
	const e = sp * sp * (3 - 2 * sp);
	// handheld selfie drift
	const sx = Math.sin(t * 1.3) * 7 + Math.sin(t * 3.1 + 1) * 3;
	const sy = Math.sin(t * 1.1 + 2) * 6 + Math.sin(t * 2.7) * 3;
	const rot = Math.sin(t * 0.9) * 0.5;
	const vidEnd = F(LEN[hook]) - 1;
	const ws = words(hook);
	const caps = blocks(ws);
	const capTop = 1290 + e * 480;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `translateY(${e * SHIFT}px)`}}>
				<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg) scale(1.06)`}}>
					{f < vidEnd ? (
						<OffthreadVideo src={staticFile(`ad11/a/${hook.toLowerCase()}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					) : (
						<Freeze frame={vidEnd}>
							<OffthreadVideo src={staticFile(`ad11/a/${hook.toLowerCase()}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
						</Freeze>
					)}
				</AbsoluteFill>
			</AbsoluteFill>
			{ins.map((s, k) => (
				<Sequence key={k} from={F(s.at)} durationInFrames={F(s.len)}>
					<InsertPanel len={s.len}>{s.el}</InsertPanel>
				</Sequence>
			))}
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
			<Audio src={staticFile('ad11/amb.mp3')} volume={0.55} />
		</AbsoluteFill>
	);
};

export const AD11H206: React.FC = () => <AD11 hook="H206" />;
export const AD11H207: React.FC = () => <AD11 hook="H207" />;
export const AD11H208: React.FC = () => <AD11 hook="H208" />;
export {HOOK_WORDS};
