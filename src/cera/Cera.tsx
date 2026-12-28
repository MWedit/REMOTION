import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {BODY, HOOKS, W} from './words';

export const CERA_FPS = 30;
const F = (s: number) => Math.round(s * CERA_FPS);

const fh = delayRender('cera-font');
new FontFace('CeraMont', `url(${staticFile('fonts/montserrat-var.ttf')})`, {weight: '100 900'}).load().then((ff) => {
	document.fonts.add(ff);
	continueRender(fh);
});

// real tube footage/photo: set to true once public/cera/tube/* exists
export const TUBE_READY = true;

type HookId = 'H146' | 'H147' | 'H148';

// body starts right after the hook's last word; the body file has 0.31 s of lead-in
const bodyOffset = (h: HookId) => HOOKS[h].end + 0.12 - 0.31;
const TAIL = 0.9;
export const ceraDuration = (h: HookId) => F(bodyOffset(h) + 33.2 + TAIL);

// ---------- visual blocks ----------
export const Clip: React.FC<{src: string; from: number; len: number; rate?: number; zoom?: [number, number]}> = ({src, from, len, rate = 1, zoom = [1.02, 1.1]}) => {
	const f = useCurrentFrame();
	const z = interpolate(f / CERA_FPS, [0, len], zoom, {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${z})`}}>
				<OffthreadVideo src={staticFile(src)} muted startFrom={F(from)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const TubePlaceholder: React.FC<{label: string}> = ({label}) => (
	<AbsoluteFill style={{background: '#2a2016', alignItems: 'center', justifyContent: 'center'}}>
		<div style={{width: 760, padding: 50, border: '6px dashed #e9c46a', borderRadius: 30, textAlign: 'center', fontFamily: 'CeraMont', color: '#f4e3b5'}}>
			<div style={{fontSize: 64, fontWeight: 900}}>TUBO REAL</div>
			<div style={{fontSize: 40, fontWeight: 600, marginTop: 20}}>{label}</div>
			<div style={{fontSize: 30, fontWeight: 500, marginTop: 24, opacity: 0.7}}>aguardando foto/vídeo do tubo</div>
		</div>
	</AbsoluteFill>
);

// page scroll stand-in until the real screen recording of the page exists
const PageScroll: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const t = f / CERA_FPS;
	const y = interpolate(t, [0, len * 0.75], [0, -1500], {extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3)});
	const hl = interpolate(t, [len * 0.75, len * 0.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const line = (w: number, k: number) => <div key={k} style={{height: 22, width: `${w}%`, background: '#d9d4cc', borderRadius: 6, marginTop: 18}} />;
	return (
		<AbsoluteFill style={{background: '#f6f3ee', overflow: 'hidden', fontFamily: 'CeraMont'}}>
			<div style={{position: 'absolute', left: 70, right: 70, top: 260 + y}}>
				<div style={{fontSize: 30, color: '#9a8f80', fontWeight: 600}}>SAÚDE MASCULINA</div>
				<div style={{fontSize: 66, fontWeight: 900, color: '#1d1a16', lineHeight: 1.1, marginTop: 20}}>O feijãozinho de cera que virou assunto entre homens de 50</div>
				{[96, 88, 92, 70, 94, 85, 90, 60, 93, 87, 91, 66, 95, 89, 72].map(line)}
				<div style={{height: 420, background: '#cdb68a', borderRadius: 20, marginTop: 40}} />
				{[92, 86, 94, 71, 90, 88, 64].map(line)}
				<div style={{marginTop: 70, fontSize: 70, fontWeight: 900, color: '#1d1a16', position: 'relative', display: 'inline-block'}}>
					Quatro passos, nesta ordem.
					<div style={{position: 'absolute', left: -10, right: -10, bottom: 4, height: 30, background: '#ffd54a', zIndex: -1, transform: `scaleX(${hl})`, transformOrigin: 'left'}} />
				</div>
				{[93, 85, 90].map(line)}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: '#fff', borderBottom: '2px solid #e4ded4'}} />
		</AbsoluteFill>
	);
};

// real product photo (public/cera/tube/tube.png) on a warm blurred table
const TubeHero: React.FC<{len: number; tag?: boolean; size?: number; dy?: number}> = ({len, tag, size = 0.6, dy = 0}) => {
	const f = useCurrentFrame();
	const t = f / CERA_FPS;
	const p = spring({frame: f, fps: CERA_FPS, config: {damping: 16}});
	const z = interpolate(t, [0, len], [1, 1.08]);
	const rot = interpolate(t, [0, len], [-7, -3]);
	const sweep = interpolate(t, [0.3, 1.3], [-60, 160], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const ring = interpolate(t, [1.5, 2.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<Img src={staticFile('cera/tube/bg.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.1 * z})`}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 45% at 50% 48%, rgba(255,210,140,0.35), rgba(0,0,0,0) 70%)'}} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(${dy + (1 - p) * 120}px) scale(${z * size})`}}>
				<div style={{position: 'relative', width: 470, height: 1167, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 40px 40px rgba(0,0,0,0.55))'}}>
					<Img src={staticFile('cera/tube/tube.png')} style={{width: '100%', height: '100%'}} />
					<div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${staticFile('cera/tube/tube.png')})`, WebkitMaskSize: '100% 100%', background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 15}%, rgba(255,255,255,0.45) ${sweep}%, rgba(255,255,255,0) ${sweep + 15}%)`}} />
					{tag ? <div style={{position: 'absolute', left: 178, top: 815, width: 170, height: 110, border: '8px solid #ffd21f', borderRadius: '50%', opacity: ring, transform: `scale(${0.6 + 0.4 * ring})`}} /> : null}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const Packshot: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f - 4, fps: CERA_FPS, config: {damping: 14}});
	const bob = Math.sin(f / 6) * 14;
	return (
		<AbsoluteFill>
			<TubeHero len={len} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${0.7 + 0.3 * p})`, opacity: p}}>
				<div style={{background: '#ffd21f', color: '#111', fontFamily: 'CeraMont', fontWeight: 900, fontSize: 92, padding: '10px 40px', borderRadius: 18, boxShadow: '0 10px 30px rgba(0,0,0,0.45)'}}>AMOSTRA GRÁTIS</div>
				<div style={{marginTop: 18, background: '#fff', color: '#111', fontFamily: 'CeraMont', fontWeight: 900, fontSize: 70, padding: '8px 34px', borderRadius: 16, boxShadow: '0 10px 30px rgba(0,0,0,0.45)'}}>SÓ O FRETE</div>
			</div>
			<svg style={{position: 'absolute', left: 440, top: 1600 + bob}} width={200} height={260} viewBox="0 0 200 260">
				<path d="M100 10 L100 190 M40 140 L100 210 L160 140" stroke="#ffd21f" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.6))'}} />
			</svg>
		</AbsoluteFill>
	);
};

export type Tr = 'cut' | 'dissolve' | 'zoom' | 'leak';
export type Shot = {at: number; tr: Tr; el: (len: number) => React.ReactNode; grade?: string};
const V = (src: string, from: number, rate = 1) => (len: number) => <Clip src={src} from={from} len={len} rate={rate} />;
const TT_GRADE = 'sepia(0.28) saturate(1.1) contrast(1.06) brightness(0.98)';

export const TR_LEN: Record<Tr, number> = {cut: 0, dissolve: 10, zoom: 8, leak: 12};

// incoming shot drawn on top of the outgoing one during the overlap
export const TransitionIn: React.FC<{tr: Tr; children: React.ReactNode}> = ({tr, children}) => {
	const f = useCurrentFrame();
	const T = TR_LEN[tr];
	if (T === 0 || f >= T) return <AbsoluteFill>{children}</AbsoluteFill>;
	const p = f / T;
	const e = p * p * (3 - 2 * p);
	if (tr === 'zoom') {
		return (
			<AbsoluteFill style={{opacity: Math.min(1, p * 1.6), transform: `scale(${1.22 - 0.22 * e})`, filter: `blur(${(1 - e) * 14}px)`}}>{children}</AbsoluteFill>
		);
	}
	if (tr === 'leak') {
		const glow = Math.sin(p * Math.PI);
		return (
			<AbsoluteFill>
				<AbsoluteFill style={{opacity: e}}>{children}</AbsoluteFill>
				<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 70% 30%, rgba(255,190,90,0.95), rgba(255,120,40,0.5) 45%, rgba(0,0,0,0) 75%)', mixBlendMode: 'screen', opacity: glow}} />
			</AbsoluteFill>
		);
	}
	return <AbsoluteFill style={{opacity: e, transform: `scale(${1.04 - 0.04 * e})`}}>{children}</AbsoluteFill>;
};

const hookShots = (h: HookId): Shot[] => {
	if (h === 'H146') return [{at: 0, tr: 'cut', el: V('cera/c/w01.mp4', 0.0)}];
	if (h === 'H147') return [{at: 0, tr: 'cut', el: V('cera/c/w02.mp4', 0.0)}];
	return [{at: 0, tr: 'cut', el: (len) => <TubeHero len={len} tag />}];
};

// body shots in body-audio time — one take per idea, joined by soft transitions
const BODY_SHOTS: Shot[] = [
	{at: 0.2, tr: 'dissolve', el: TUBE_READY ? V('cera/tube/portion.mp4', 2.6, 0.9) : () => <TubePlaceholder label="feijão saindo do tubo + feijão real" />},
	{at: 2.8, tr: 'zoom', el: V('cera/c/w06.mp4', 0.4)},
	{at: 5.15, tr: 'dissolve', el: V('cera/tt/t1.mp4', 0, 0.8), grade: TT_GRADE},
	{at: 7.55, tr: 'leak', el: V('cera/tt/t2a.mp4', 0), grade: TT_GRADE},
	{at: 8.55, tr: 'dissolve', el: V('cera/tt/t2b.mp4', 0), grade: TT_GRADE},
	{at: 9.45, tr: 'dissolve', el: V('cera/c/w08.mp4', 2.9)},
	{at: 11.05, tr: 'dissolve', el: V('cera/c/c2.mp4', 1.2)},
	{at: 13.7, tr: 'dissolve', el: V('cera/c/w04.mp4', 0.3)},
	{at: 17.25, tr: 'zoom', el: V('cera/tt/t3.mp4', 0.6), grade: TT_GRADE},
	{at: 20.42, tr: 'leak', el: V('cera/c/w05.mp4', 0.3)},
	{at: 23.85, tr: 'zoom', el: (len) => <PageScroll len={len} />},
	{at: 26.78, tr: 'leak', el: (len) => <Packshot len={len} />},
	{at: 30.62, tr: 'dissolve', el: V('cera/c/w01.mp4', 1.5)},
	{at: 31.95, tr: 'dissolve', el: (len) => <Packshot len={len} />},
];

export const Grain: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<svg style={{position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'overlay'}} width={1080} height={1920}>
				<filter id={`cg${f}`}>
					<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 50} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter={`url(#cg${f})`} />
			</svg>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)'}} />
		</>
	);
};

// one word at a time, lower third
const Word: React.FC<{text: string; top?: number}> = ({text, top = 1300}) => {
	const f = useCurrentFrame();
	const s = interpolate(f, [0, 3], [0.82, 1], {extrapolateRight: 'clamp'});
	const clean = text.replace(/[.,!?]/g, '').toUpperCase();
	const size = Math.min(120, Math.floor(920 / (clean.length * 0.72)));
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', transform: `scale(${s})`}}>
			<span
				style={{
					fontFamily: 'CeraMont',
					fontWeight: 900,
					fontSize: size,
					color: '#fff',
					letterSpacing: 1,
					textShadow: '0 6px 0 rgba(0,0,0,0.55), 0 0 22px rgba(0,0,0,0.85), 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000',
				}}
			>
				{clean}
			</span>
		</div>
	);
};

export const Words: React.FC<{words: W[]; offset: number; until?: number; top?: number}> = ({words, offset, until, top}) => {
	// each word starts at least 3 frames after the previous one, so two never share a frame
	const starts: number[] = [];
	words.forEach(([, a], k) => starts.push(Math.max(F(a + offset), k ? starts[k - 1] + 3 : 0)));
	return (
		<>
			{words.map(([w, a, e], k) => {
				const next = k + 1 < words.length ? starts[k + 1] : F((until ?? a + 0.6) + offset);
				const end = Math.min(next, F(e + 0.35 + offset));
				return (
					<Sequence key={k} from={starts[k]} durationInFrames={Math.max(1, end - starts[k])}>
						<Word text={w} top={top} />
					</Sequence>
				);
			})}
		</>
	);
};

const Headline: React.FC = () => {
	const f = useCurrentFrame();
	const p = spring({frame: f, fps: CERA_FPS, config: {damping: 15}});
	const out = interpolate(f, [F(3.8), F(4.0)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const st: React.CSSProperties = {
		fontFamily: 'CeraMont',
		fontWeight: 900,
		color: '#fff',
		lineHeight: 1.02,
		textShadow: '0 6px 0 rgba(0,0,0,0.5), 0 0 26px rgba(0,0,0,0.8), 4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000',
	};
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', opacity: out, transform: `translateY(${(1 - p) * -40}px)`}}>
			<div style={{...st, fontSize: 112}}>UM FEIJÃOZINHO.</div>
			<div style={{...st, fontSize: 150, color: '#ffd21f'}}>SÓ ISSO.</div>
		</div>
	);
};

export const Cera: React.FC<{hook: HookId}> = ({hook}) => {
	const off = bodyOffset(hook);
	const total = off + 33.2 + TAIL;
	const shots: Shot[] = [...hookShots(hook), ...BODY_SHOTS.map((s) => ({...s, at: s.at + off}))];
	// the hook's first insert always holds the first 4 s
	shots.forEach((s, k) => {
		if (k > 0 && s.at < 4.0) s.at = 4.0;
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{filter: 'contrast(1.04) saturate(1.06) sepia(0.08)'}}>
				{shots.map((s, k) => {
					const nextShot = k + 1 < shots.length ? shots[k + 1] : null;
					const end = nextShot ? nextShot.at + TR_LEN[nextShot.tr] / CERA_FPS : total;
					const start = k === 0 ? 0 : s.at;
					return (
						<Sequence key={k} from={F(start)} durationInFrames={F(end) - F(start)}>
							<TransitionIn tr={k === 0 ? 'cut' : s.tr}>
								<AbsoluteFill style={{filter: s.grade}}>{s.el(end - start)}</AbsoluteFill>
							</TransitionIn>
						</Sequence>
					);
				})}
			</AbsoluteFill>
			<Grain />
			<Sequence durationInFrames={F(4.0)}>
				<Headline />
			</Sequence>
			<Words words={HOOKS[hook].words} offset={0} until={HOOKS[hook].end} />
			<Words words={BODY} offset={off} until={33.2} />
			<Audio src={staticFile(`cera/vo/${hook.toLowerCase()}.mp3`)} />
			<Sequence from={F(off)}>
				<Audio src={staticFile('cera/vo/body.mp3')} />
			</Sequence>
			{shots.map((s, k) =>
				k > 0 && (s.tr === 'zoom' || s.tr === 'leak') ? (
					<Sequence key={`sx${k}`} from={Math.max(0, F(s.at) - 4)} durationInFrames={F(1.2)}>
						<Audio src={staticFile('cera/sfx/swish.mp3')} volume={0.18} />
					</Sequence>
				) : null,
			)}
			<Audio src={staticFile('cera/sfx/beat.mp3')} volume={(f) => interpolate(f, [0, 10, F(total) - 20, F(total)], [0, 0.13, 0.13, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
		</AbsoluteFill>
	);
};

export const CeraH146: React.FC = () => <Cera hook="H146" />;
export const CeraH147: React.FC = () => <Cera hook="H147" />;
export const CeraH148: React.FC = () => <Cera hook="H148" />;
