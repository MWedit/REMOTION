import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';

// shared pieces of the voice-driven UGC ads: a list of parts, each tied to a speech segment
export type W = [string, number, number];
export type Seg = {track: string; at: number; len: number; words: W[]};
export const FPS = 30;
export const F = (s: number) => Math.round(s * FPS);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type Overlay = {at: number; to: number; el: (len: number) => React.ReactNode}; // seconds inside the part
export type Sfx = {src: string; at: number; pk: number; v: number; len?: number}; // `at` is where the peak (pk seconds into the file) lands
export type Part = {
	seg: string;
	lead?: number; // room before the voice
	tail?: number; // room after the voice
	voiceOnly?: boolean; // no talking take under it, the overlays fill the frame
	origin?: string; // punch-in centre
	cam?: [number, number][]; // [from second, scale] dry punch-ins
	over?: Overlay[];
	sfx?: Sfx[];
	noCaption?: boolean;
	captionTop?: number;
};
type LabelLine = {t: string; size: number; bg: string; fg: string; delay?: number};
export type Ad = {dir: string; seg: Record<string, Seg>; parts: Part[]; music: string; musicVol: number; musicFrom?: number; wordByWord?: boolean};

export const finder = (seg: Record<string, Seg>) => (s: string, w: string, n = 0) => {
	const hit = seg[s].words.filter((x) => x[0] === w)[n];
	if (!hit) throw new Error(`word not found: ${s} ${w} #${n}`);
	return hit[1];
};

// ---------- lettering ----------
export const Y = {bg: '#ffd21f', fg: '#111'};
export const K = {bg: '#111', fg: '#fff'};
export const White = {bg: '#fff', fg: '#111'};
const box: React.CSSProperties = {fontFamily: 'CeraMont', fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1, borderRadius: 14, boxShadow: '0 10px 26px rgba(0,0,0,0.45)'};
export const Label: React.FC<{top: number; lines: LabelLine[]; still?: boolean; left?: number; width?: number}> = ({top, lines, still, left = 0, width = 1080}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left, width, top, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			{lines.map((l, k) => {
				const p = still ? 1 : spring({frame: f - F(l.delay ?? 0), fps: FPS, config: {damping: 14}, durationInFrames: 12});
				return (
					<div key={k} style={{...box, fontSize: l.size, background: l.bg, color: l.fg, padding: '16px 32px', marginTop: k ? -4 : 0, opacity: Math.min(1, p * 2), transform: `scale(${0.7 + 0.3 * p})`}}>{l.t}</div>
				);
			})}
		</div>
	);
};
export const label = (top: number, lines: LabelLine[], still = false) => () => <Label still={still} top={top} lines={lines} />;

export const Arrow: React.FC<{top: number}> = ({top}) => {
	const f = useCurrentFrame();
	const bob = Math.sin((f / FPS) * Math.PI * 3) * 16;
	return (
		<svg width={130} height={150} viewBox="0 0 150 170" style={{position: 'absolute', left: 475, top: top + bob}}>
			<path d="M75 8 V130 M18 82 L75 146 L132 82" fill="none" stroke="#111" strokeWidth={42} strokeLinecap="round" strokeLinejoin="round" />
			<path d="M75 8 V130 M18 82 L75 146 L132 82" fill="none" stroke="#ffd21f" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
};

// ---------- captions: big, white, black outline ----------
const phrases = (words: W[]) => {
	const out: W[][] = [[]];
	words.forEach((w, k) => {
		const cur = out[out.length - 1];
		cur.push(w);
		const next = words[k + 1];
		if (!next) return;
		const len = cur.map((x) => x[0]).join(' ').length;
		const rest = words.slice(k + 1).findIndex((x) => /[,.:?]$/.test(x[0])) + 1;
		if (/[,.:?]$/.test(w[0]) || (len + next[0].length > 24 && rest !== 1) || len > 30) out.push([]);
	});
	// a phrase never ends on a loose small word (a, o, de, que)
	out.forEach((p, k) => {
		while (out[k + 1] && p.length > 1 && /^\p{L}{1,3}$/u.test(p[p.length - 1][0])) out[k + 1].unshift(p.pop() as W);
	});
	return out;
};
const Captions: React.FC<{words: W[]; lead: number; end: number; one?: boolean; top: number}> = ({words, lead, end, one, top}) => {
	const f = useCurrentFrame();
	const ps = one ? words.map((w) => [w]) : phrases(words);
	const k = ps.findIndex((p, i) => f >= (i ? F(p[0][1] + lead) : 0) && f < (ps[i + 1] ? F(ps[i + 1][0][1] + lead) : F(end)));
	if (k < 0) return null;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', textWrap: 'balance', fontFamily: 'CeraMont', fontWeight: 900, fontSize: one ? 104 : 78, lineHeight: 1.1, color: '#fff', WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', strokeLinejoin: 'round'} as React.CSSProperties}>
			<div>{ps[k].map((w) => w[0]).join(' ')}</div>
		</div>
	);
};

export const Take: React.FC<{dir: string; src: string; from: number; rate?: number; zoom?: number; origin?: string}> = ({dir, src, from, rate = 1, zoom = 1, origin = '50% 50%'}) => (
	<AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: origin}}>
		<OffthreadVideo src={staticFile(`${dir}/i/${src}.mp4`)} muted startFrom={F(from)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
	</AbsoluteFill>
);
// a printed picture or packshot: slow push-in with a hint of hand movement
export const Still: React.FC<{dir: string; src: string; z0?: number; z1?: number; dur?: number; origin?: string}> = ({dir, src, z0 = 1.04, z1 = 1.14, dur = 4, origin = '50% 50%'}) => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const z = interpolate(t, [0, dur], [z0, z1], clamp);
	const x = Math.sin(t * 1.7) * 5 + Math.sin(t * 3.1) * 2;
	const y = Math.cos(t * 1.3) * 5;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<Img src={staticFile(`${dir}/i/${src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${z})`, transformOrigin: origin}} />
		</AbsoluteFill>
	);
};

// ---------- sounds from the user's library ----------
export const pop = (t: number): Sfx => ({src: 'sfx_heitor/scroll.mp3', at: t + 0.04, pk: 0.26, v: 0.17, len: 0.7});
export const hit = (t: number): Sfx => ({src: 'sfx_heitor/impact_bass.mp3', at: t + 0.04, pk: 0.08, v: 0.2, len: 1.2});
export const chime = (t: number): Sfx => ({src: 'sfx_heitor/magic_spells_-_chime_bells__delight_win_ding.mp3', at: t + 0.1, pk: 2.42, v: 0.4, len: 4});
export const swish = (t: number): Sfx => ({src: 'sfx_heitor/whoosh_two.mp3', at: t + 0.12, pk: 0.52, v: 0.42, len: 1.1});

const LEAD = 0.06;
const TAIL = 0.12;
const layout = (ad: Ad) => {
	let t = 0;
	return ad.parts.map((p) => {
		const lead = p.lead ?? LEAD;
		const len = lead + ad.seg[p.seg].len + (p.tail ?? TAIL);
		const start = t;
		t += len;
		return {p, lead, start, len};
	});
};
export const adFrames = (ad: Ad) => {
	const l = layout(ad);
	return F(l[l.length - 1].start + l[l.length - 1].len);
};

const PartView: React.FC<{ad: Ad; p: Part; lead: number; len: number}> = ({ad, p, lead, len}) => {
	const f = useCurrentFrame();
	const s = ad.seg[p.seg];
	const from = Math.max(0, s.at - lead);
	const scale = [...(p.cam ?? [])].reverse().find(([a]) => f >= F(a ? a + lead : 0))?.[1] ?? 1;
	return (
		<AbsoluteFill>
			{p.voiceOnly ? null : (
				<AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: p.origin ?? '48% 28%'}}>
					<Take dir={ad.dir} src={s.track} from={from} />
				</AbsoluteFill>
			)}
			{(p.over ?? []).map((o, k) => {
				const a = o.at ? o.at + lead : 0;
				const b = Math.min(len, o.to + lead);
				return (
					<Sequence key={k} from={F(a)} durationInFrames={Math.max(1, F(b) - F(a))}>
						{o.el(b - a)}
					</Sequence>
				);
			})}
			{p.noCaption ? null : <Captions words={s.words} lead={lead} end={lead + s.len + 0.1} one={ad.wordByWord} top={p.captionTop ?? 1420} />}
			<Audio src={staticFile(`${ad.dir}/t_${s.track}.mp3`)} startFrom={F(from)} volume={(x) => interpolate(x, [0, 1, F(len) - 2, F(len)], [0, 1, 1, 0], clamp)} />
			{(p.sfx ?? []).map((x, k) => {
				const st = F(x.at + lead - x.pk);
				const n = F(x.len ?? 1.2) + Math.min(0, st);
				return (
					<Sequence key={`s${k}`} from={Math.max(0, st)} durationInFrames={n}>
						<Audio src={staticFile(x.src)} startFrom={Math.max(0, -st)} volume={(q) => x.v * interpolate(q, [n - 6, n], [1, 0], clamp)} />
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};

export const AdView: React.FC<{ad: Ad}> = ({ad}) => {
	const total = adFrames(ad);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{layout(ad).map(({p, lead, start, len}, k) => (
				<Sequence key={k} from={F(start)} durationInFrames={F(start + len) - F(start)}>
					<PartView ad={ad} p={p} lead={lead} len={len} />
				</Sequence>
			))}
			<Audio src={staticFile(`trilhas/${ad.music}.mp3`)} startFrom={F(ad.musicFrom ?? 0)} volume={(f) => ad.musicVol * interpolate(f, [0, 8, total - 20, total], [0, 1, 1, 0], clamp)} />
		</AbsoluteFill>
	);
};
