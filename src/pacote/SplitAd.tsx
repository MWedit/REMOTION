import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {Clip, Grain, Shot, TR_LEN, TransitionIn, Words} from '../cera/Cera';
import type {W} from '../cera/words';

export const AD_FPS = 30;
const F = (s: number) => Math.round(s * AD_FPS);

export type HookData = Record<string, {words: W[]; end: number}>;
export type AdConfig = {
	dir: string; // public folder
	hooks: HookData;
	body: W[];
	bodyLead: number; // silence at the start of body.mp3
	headline: [string, string];
	headlineSize?: number;
	top: {src: string; rate: number}; // split-screen top panel (1080x806)
	expand: {src: string; from?: number; rate: number}; // what fills the screen after the hook
	expandDelay?: number;
	shots: Shot[]; // times relative to body.mp3; first shot replaces the expanded hook
	packAt: number;
	steps?: string[];
	sfx: {src: string; at: number; v: number; len?: number; abs?: boolean}[];
};

const PAGE = 3.1;
const offset = (c: AdConfig, h: string) => c.hooks[h].end + 0.12 - c.bodyLead;
const voiceEnd = (c: AdConfig) => c.body[c.body.length - 1][2];
export const pageAt = (c: AdConfig) => voiceEnd(c) + 0.55;
export const adDuration = (c: AdConfig, h: string) => F(offset(c, h) + pageAt(c) + PAGE);
export const wordAt = (body: W[]) => (w: string, n = 0) => {
	const hit = body.filter((x) => x[0] === w)[n];
	if (!hit) throw new Error(`word not found: ${w} #${n}`);
	return hit[1];
};

const SPLIT = 806;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const clip = (dir: string) => (src: string, from = 0, rate = 1, zoom: [number, number] = [1.02, 1.1]) => (len: number) => <Clip src={`${dir}/i/${src}.mp4`} from={from} len={len} rate={rate} zoom={zoom} />;

// top: closed package. bottom: the real tube turning in the hand
const SplitHook: React.FC<{c: AdConfig; expandAt: number}> = ({c, expandAt}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f - expandAt, fps: AD_FPS, config: {damping: 200}, durationInFrames: 11});
	const h = SPLIT + (1920 - SPLIT) * p;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<div style={{position: 'absolute', left: 0, top: SPLIT, width: 1080, height: 1920 - SPLIT, overflow: 'hidden'}}>
				<OffthreadVideo src={staticFile('pacote/i/mao.mp4')} muted style={{position: 'absolute', left: 0, top: -205, width: 1080, height: 1920}} />
			</div>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: h, overflow: 'hidden', borderBottom: p < 0.98 ? '8px solid #fff' : undefined, boxSizing: 'border-box'}}>
				{f < expandAt ? (
					<OffthreadVideo src={staticFile(`${c.dir}/i/${c.top.src}.mp4`)} muted playbackRate={c.top.rate} style={{width: 1080, height: SPLIT, transform: `scale(${1.02 + f * 0.0006})`}} />
				) : (
					<Sequence from={expandAt}>
						<OffthreadVideo src={staticFile(`${c.dir}/i/${c.expand.src}.mp4`)} muted startFrom={F(c.expand.from ?? 0)} playbackRate={c.expand.rate} style={{position: 'absolute', left: 0, top: (h - 1920) / 2, width: 1080, height: 1920}} />
					</Sequence>
				)}
			</div>
		</AbsoluteFill>
	);
};

export const Limp: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	return <Img src={staticFile('pacote/i/murcha.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: '42% 52%', transform: `scale(${interpolate(f / AD_FPS, [0, len], [1.25, 1.5], clamp)})`, filter: 'saturate(0.75) brightness(0.92)'}} />;
};

// neutral order page scrolling (stand-in for a recording of the real page)
const Page: React.FC<{steps: string[]}> = ({steps}) => {
	const f = useCurrentFrame();
	const y = interpolate(f, [8, 38, 50, 78], [0, -760, -760, -1330], {...clamp, easing: (x) => x * x * (3 - 2 * x)});
	const tap = interpolate(f, [80, 84, 88], [1, 0.94, 1], clamp);
	const font: React.CSSProperties = {fontFamily: 'CeraMont', color: '#1d2a14'};
	const step = (n: number, t: string) => (
		<div key={n} style={{display: 'flex', alignItems: 'center', gap: 32, marginTop: 40}}>
			<div style={{...font, width: 92, height: 92, borderRadius: 46, background: '#4f6b2c', color: '#fff', fontWeight: 900, fontSize: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{n}</div>
			<div style={{...font, fontWeight: 700, fontSize: 50, lineHeight: 1.15}}>{t}</div>
		</div>
	);
	return (
		<AbsoluteFill style={{background: '#f7f5ec', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: y}}>
				<div style={{height: 1010, background: 'linear-gradient(180deg,#dfe8c8,#f7f5ec)', position: 'relative'}}>
					<Img src={staticFile('cera/tube/tube.png')} style={{position: 'absolute', left: 372, top: 190, height: 800, filter: 'drop-shadow(0 24px 26px rgba(0,0,0,0.3))'}} />
				</div>
				<div style={{padding: '40px 80px'}}>
					<div style={{...font, fontWeight: 900, fontSize: 84, lineHeight: 1.05}}>Vicron Cera Ultra Honey</div>
					<div style={{...font, fontWeight: 600, fontSize: 48, marginTop: 24, opacity: 0.75}}>Cera de mel · tubo de 10 g</div>
					<div style={{marginTop: 50, background: '#fff', borderRadius: 30, padding: '20px 50px 56px', boxShadow: '0 8px 30px rgba(0,0,0,0.08)'}}>
						{steps.map((t, i) => step(i + 1, t))}
					</div>
					<div style={{...font, marginTop: 70, fontWeight: 900, fontSize: 96, textAlign: 'center', lineHeight: 1.05}}>
						Amostra grátis
						<div style={{fontSize: 56, fontWeight: 700, marginTop: 14}}>você paga só o frete</div>
					</div>
					<div style={{marginTop: 44, background: '#35c21a', color: '#fff', borderRadius: 26, padding: '46px 0', textAlign: 'center', fontFamily: 'CeraMont', fontWeight: 900, fontSize: 58, transform: `scale(${tap})`, boxShadow: '0 14px 30px rgba(53,194,26,0.4)'}}>PEDIR MINHA AMOSTRA</div>
					<div style={{height: 900}} />
				</div>
			</div>
		</AbsoluteFill>
	);
};

const Headline: React.FC<{c: AdConfig}> = ({c}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f, fps: AD_FPS, config: {damping: 13}});
	const out = interpolate(f, [F(3.8), F(4)], [1, 0], clamp);
	const box: React.CSSProperties = {fontFamily: 'CeraMont', fontWeight: 900, fontSize: c.headlineSize ?? 82, whiteSpace: 'nowrap', lineHeight: 1, padding: '16px 34px', borderRadius: 14, boxShadow: '0 10px 26px rgba(0,0,0,0.45)'};
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: SPLIT - 118, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: out, transform: `scale(${0.7 + 0.3 * p})`}}>
			<div style={{...box, background: '#ffd21f', color: '#111'}}>{c.headline[0]}</div>
			<div style={{...box, background: '#111', color: '#fff', marginTop: -4}}>{c.headline[1]}</div>
		</div>
	);
};

const Sfx: React.FC<{src: string; t: number; v: number; len?: number}> = ({src, t, v, len = 1.5}) => (
	<Sequence from={Math.max(0, F(t))} durationInFrames={F(len)}>
		<Audio src={staticFile(src)} volume={(f) => v * interpolate(f, [F(len) - 8, F(len)], [1, 0], clamp)} />
	</Sequence>
);

export const SplitAd: React.FC<{c: AdConfig; hook: string}> = ({c, hook}) => {
	const off = offset(c, hook);
	const total = off + pageAt(c) + PAGE;
	const steps = c.steps ?? ['Preencha o endereço', 'Pague só o frete', 'Receba em pacote fechado'];
	const all: Shot[] = [...c.shots, {at: pageAt(c), tr: 'zoom', el: () => <Page steps={steps} />}];
	const shots = all.map((s) => ({...s, at: s.at + off}));
	const pack = off + c.packAt;
	const page = off + pageAt(c);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{filter: 'contrast(1.03) saturate(1.04)'}}>
				<Sequence durationInFrames={F(shots[0].at + TR_LEN[shots[0].tr] / AD_FPS)}>
					<SplitHook c={c} expandAt={F(off + c.bodyLead - 0.07 + (c.expandDelay ?? 0))} />
				</Sequence>
				{shots.map((s, k) => {
					const next = shots[k + 1];
					const end = next ? next.at + TR_LEN[next.tr] / AD_FPS : total;
					return (
						<Sequence key={k} from={F(s.at)} durationInFrames={F(end) - F(s.at)}>
							<TransitionIn tr={s.tr}>{s.el(end - s.at)}</TransitionIn>
						</Sequence>
					);
				})}
			</AbsoluteFill>
			<Sequence durationInFrames={F(page)}>
				<Grain />
			</Sequence>
			<Sequence durationInFrames={F(4)}>
				<Headline c={c} />
			</Sequence>
			<Words words={c.hooks[hook].words} offset={0} until={c.hooks[hook].end} top={1560} />
			<Words words={c.body} offset={off} until={voiceEnd(c) + 0.3} />
			<Audio src={staticFile(`${c.dir}/${hook.toLowerCase()}.mp3`)} />
			<Sequence from={F(off)}>
				<Audio src={staticFile(`${c.dir}/body.mp3`)} />
			</Sequence>
			<Sfx src="cera/sfx/swish.mp3" t={off + c.bodyLead - 0.19} v={0.2} />
			{shots.filter((s) => s.tr === 'zoom').map((s) => (
				<Sfx key={s.at} src="cera/sfx/swish.mp3" t={s.at - 0.13} v={0.16} />
			))}
			{c.sfx.map((x, k) => (
				<Sfx key={k} src={x.src} t={x.abs ? x.at : off + x.at} v={x.v} len={x.len} />
			))}
			<Sfx src="pacote/sfx/clack.mp3" t={page + 2.72} v={0.25} />
			<Audio
				src={staticFile('pacote/beat.mp3')}
				volume={(f) => interpolate(f, [0, 8, F(pack) - 6, F(pack) + 12, F(page), F(page) + 10, F(total) - 12, F(total)], [0.05, 0.11, 0.11, 0.19, 0.19, 0.32, 0.32, 0], clamp)}
			/>
		</AbsoluteFill>
	);
};
