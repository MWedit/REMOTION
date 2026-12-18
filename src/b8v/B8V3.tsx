import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Img,
	OffthreadVideo,
	Sequence,
	continueRender,
	delayRender,
	interpolate,
	random,
	spring,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {ASSISTA_AT, B8_FPS, BASE_LEN, CARD_AT} from './B8V1';
import {PHRASES, isKey, phraseEnd} from './phrases';

const F = (s: number) => Math.round(s * B8_FPS);
export const b8v3Duration = F(BASE_LEN);

const fontHandle = delayRender('b8v3-fonts');
Promise.all([
	new FontFace('B3Type', `url(${staticFile('fonts/special-elite.ttf')})`).load(),
	new FontFace('B3Anton', `url(${staticFile('fonts/anton.ttf')})`).load(),
]).then((fs) => {
	fs.forEach((f) => document.fonts.add(f));
	continueRender(fontHandle);
});

const RED = '#b3141c';
const PAPER = '#efe6d2';
const img = (n: string) => staticFile(`b8v3/img/${n}.jpg`);
const vid = (n: string) => staticFile(`b8v3/c/${n}.mp4`);

// ---------- building blocks ----------
const Desk: React.FC = () => (
	<AbsoluteFill>
		<Img src={img('i15')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.62) saturate(0.9) blur(2px)'}} />
	</AbsoluteFill>
);

type Mark = {at: number; x: number; y: number; r: number};

const RedCircle: React.FC<{m: Mark; t: number}> = ({m, t}) => {
	const p = interpolate(t, [m.at, m.at + 0.45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	if (p <= 0) return null;
	const len = 2 * Math.PI * m.r * 1.15;
	return (
		<svg style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible'}}>
			<ellipse
				cx={m.x}
				cy={m.y}
				rx={m.r * 1.15}
				ry={m.r}
				fill="none"
				stroke={RED}
				strokeWidth={9}
				strokeLinecap="round"
				strokeDasharray={len}
				strokeDashoffset={len * (1 - p)}
				transform={`rotate(-8 ${m.x} ${m.y})`}
				opacity={0.9}
			/>
		</svg>
	);
};

// printed photograph lying on the desk, slow documentary zoom
const Photo: React.FC<{src: string; land?: boolean; rot?: number; len: number; marks?: Mark[]; t0: number; zoomTo?: [number, number]}> = ({
	src,
	land,
	rot = -2,
	len,
	marks = [],
	t0,
	zoomTo = [50, 50],
}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const z = interpolate(t, [0, len], [1, 1.1]);
	const w = land ? 980 : 900;
	const h = land ? 735 : 1200;
	return (
		<AbsoluteFill>
			<Desk />
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${zoomTo[0]}% ${zoomTo[1]}%`}}>
				<div
					style={{
						position: 'absolute',
						left: (1080 - w) / 2,
						top: (1920 - h) / 2 - 80,
						width: w,
						height: h,
						background: '#f7f3ea',
						padding: 22,
						paddingBottom: 30,
						boxSizing: 'border-box',
						transform: `rotate(${rot}deg)`,
						boxShadow: '0 24px 50px rgba(0,0,0,0.6), 0 2px 6px rgba(0,0,0,0.4)',
					}}
				>
					<div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}>
						<Img src={img(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.05) saturate(0.92)'}} />
						<AbsoluteFill style={{background: 'linear-gradient(160deg, rgba(255,255,255,0.10), rgba(0,0,0,0) 40%, rgba(0,0,0,0.12))'}} />
						{marks.map((m, k) => (
							<RedCircle key={k} m={m} t={t + t0} />
						))}
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const Clip: React.FC<{src: string; from: number; len: number; rate?: number; zoom?: [number, number]}> = ({src, from, len, rate = 1, zoom = [1.02, 1.08]}) => {
	const f = useCurrentFrame();
	const z = interpolate(f / B8_FPS, [0, len], zoom);
	return (
		<AbsoluteFill style={{transform: `scale(${z})`}}>
			<OffthreadVideo src={vid(src)} muted startFrom={F(from)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.06) saturate(0.85) sepia(0.12)'}} />
		</AbsoluteFill>
	);
};

const Stamp: React.FC<{text: string; at: number; x: number; y: number; rot?: number; size?: number}> = ({text, at, x, y, rot = -12, size = 110}) => {
	const f = useCurrentFrame();
	const lf = f - F(at);
	if (lf < 0) return null;
	const s = interpolate(lf, [0, 4], [2.3, 1], {extrapolateRight: 'clamp'});
	const op = interpolate(lf, [0, 3], [0, 0.88], {extrapolateRight: 'clamp'});
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`,
				opacity: op,
				border: `9px solid ${RED}`,
				borderRadius: 10,
				padding: '6px 26px 0',
				color: RED,
				fontFamily: 'B3Anton',
				fontSize: size,
				letterSpacing: 8,
				lineHeight: 1.15,
				mixBlendMode: 'multiply',
				whiteSpace: 'nowrap',
				// rough ink: speckle mask
				WebkitMaskImage:
					'repeating-radial-gradient(circle at 30% 40%, #000 0 3px, rgba(0,0,0,0.75) 3px 4px, #000 4px 9px), linear-gradient(#000,#000)',
				WebkitMaskComposite: 'source-in',
			}}
		>
			{text}
		</div>
	);
};

// calendar sheet: days crossed off up to the 2nd week
const Calendar: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const z = interpolate(t, [0, len], [1, 1.08]);
	const crossed = Math.floor(interpolate(t, [0.1, 1.0], [0, 14], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	const ring = interpolate(t, [1.0, 1.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cell = 128;
	return (
		<AbsoluteFill>
			<Desk />
			<AbsoluteFill style={{transform: `scale(${z})`}}>
				<div style={{position: 'absolute', left: 70, top: 300, width: 940, height: 1040, background: PAPER, transform: 'rotate(1.5deg)', boxShadow: '0 24px 50px rgba(0,0,0,0.6)'}}>
					<div style={{height: 120, background: '#2b2b2b', color: PAPER, fontFamily: 'B3Type', fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: 6}}>
						DIAS DE TRATAMENTO
					</div>
					<div style={{position: 'absolute', left: 22, top: 150, display: 'grid', gridTemplateColumns: `repeat(7, ${cell}px)`, gap: 0}}>
						{Array.from({length: 28}).map((_, i) => (
							<div key={i} style={{width: cell, height: cell + 74, border: '1.5px solid #9a8f7a', boxSizing: 'border-box', position: 'relative', fontFamily: 'B3Type', fontSize: 40, color: '#2a2a2a', padding: 8}}>
								{i + 1}
								{i < crossed ? (
									<svg style={{position: 'absolute', left: 14, top: 30, overflow: 'visible'}} width={100} height={150}>
										<path d={`M10 20 L90 130 M90 22 L12 128`} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
									</svg>
								) : null}
								{i === 13 && ring > 0 ? (
									<svg style={{position: 'absolute', left: -14, top: -10, overflow: 'visible'}} width={150} height={220}>
										<ellipse cx={78} cy={108} rx={74} ry={104} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={560} strokeDashoffset={560 * (1 - ring)} />
									</svg>
								) : null}
							</div>
						))}
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// typed report with three checks
const Checklist: React.FC<{len: number; t0: number}> = ({len, t0}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const z = interpolate(t, [0, len], [1, 1.07]);
	const items: [string, number][] = [
		['SEM DOR', 33.28],
		['SEM ARDÊNCIA', 34.16],
		['SEM PINGA-PINGA', 35.3],
	];
	return (
		<AbsoluteFill>
			<Desk />
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 45%'}}>
				<div style={{position: 'absolute', left: 90, top: 260, width: 900, height: 1150, background: PAPER, transform: 'rotate(-1.2deg)', boxShadow: '0 24px 50px rgba(0,0,0,0.6)', fontFamily: 'B3Type', color: '#1e1e1e', padding: '80px 80px'}}>
					<div style={{fontSize: 54, letterSpacing: 3, borderBottom: '3px solid #1e1e1e', paddingBottom: 18}}>RELATÓRIO · 2ª SEMANA</div>
					{items.map(([txt, at], k) => {
						const shown = t + t0 >= at - 0.25;
						const chk = interpolate(t + t0, [at, at + 0.25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
						const typed = Math.floor(interpolate(t + t0, [at - 0.25, at + 0.1], [0, txt.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
						return (
							<div key={k} style={{display: 'flex', alignItems: 'center', marginTop: 90, fontSize: 70, opacity: shown ? 1 : 0}}>
								<div style={{width: 84, height: 84, border: '4px solid #1e1e1e', marginRight: 40, position: 'relative'}}>
									<svg style={{position: 'absolute', left: -6, top: -26, overflow: 'visible'}} width={110} height={120}>
										<path d="M10 70 L42 104 L104 8" stroke={RED} strokeWidth={11} fill="none" strokeLinecap="round" strokeDasharray={190} strokeDashoffset={190 * (1 - chk)} />
									</svg>
								</div>
								{txt.slice(0, typed)}
							</div>
						);
					})}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// generic newspaper clippings (no outlet names)
const Clipping: React.FC<{head: string; x: number; y: number; w: number; rot: number; delay: number}> = ({head, x, y, w, rot, delay}) => {
	const f = useCurrentFrame();
	const p = spring({frame: f - F(delay), fps: B8_FPS, config: {damping: 16, stiffness: 140}});
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				background: '#ece6d6',
				padding: '26px 30px 34px',
				transform: `translateY(${(1 - p) * 120}px) rotate(${rot}deg)`,
				opacity: p,
				boxShadow: '0 18px 40px rgba(0,0,0,0.55)',
				clipPath: 'polygon(0 2%, 6% 0, 18% 1.5%, 33% 0, 51% 1%, 70% 0, 86% 1.8%, 100% 0, 99% 30%, 100% 62%, 98.5% 100%, 80% 98.5%, 62% 100%, 41% 98%, 22% 100%, 4% 98.5%, 1% 70%, 0 36%)',
			}}
		>
			<div style={{fontFamily: 'B3Anton', fontSize: 62, lineHeight: 1.05, color: '#151515', textTransform: 'uppercase'}}>{head}</div>
			<div style={{marginTop: 18, display: 'flex', gap: 14}}>
				{[0, 1].map((c) => (
					<div key={c} style={{flex: 1}}>
						{Array.from({length: 7}).map((_, i) => (
							<div key={i} style={{height: 9, background: '#8d8778', marginTop: 9, width: `${78 + random(`l${head}${c}${i}`) * 22}%`}} />
						))}
					</div>
				))}
			</div>
		</div>
	);
};

const Clippings: React.FC<{heads: string[]; len: number}> = ({heads, len}) => {
	const f = useCurrentFrame();
	const z = interpolate(f / B8_FPS, [0, len], [1, 1.08]);
	const pos: [number, number, number, number][] = [
		[60, 200, 760, -3],
		[230, 600, 780, 2.5],
		[90, 990, 720, -1.5],
	];
	return (
		<AbsoluteFill>
			<Desk />
			<AbsoluteFill style={{transform: `scale(${z})`}}>
				{heads.map((h, k) => (
					<Clipping key={k} head={h} x={pos[k][0]} y={pos[k][1]} w={pos[k][2]} rot={pos[k][3]} delay={k * 0.45} />
				))}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// cork board: bottle, disposable cups, lunchbox in the microwave, linked by red string; zoom on each
const Board: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const pins: {src: string; x: number; y: number; w: number; h: number; rot: number}[] = [
		{src: 'i10', x: 90, y: 220, w: 430, h: 570, rot: -4},
		{src: 'i11', x: 570, y: 560, w: 420, h: 560, rot: 3},
		{src: 'i09', x: 130, y: 1170, w: 600, h: 450, rot: -2},
	];
	const pinPt = (k: number) => [pins[k].x + pins[k].w / 2, pins[k].y + 18];
	// camera path: wide -> photo 1 -> photo 2 -> photo 3
	const keys = [0, 0.35, 1.25, 2.15, len];
	const cams: [number, number, number][] = [
		[1, 540, 960],
		[1.55, pins[0].x + pins[0].w / 2, pins[0].y + pins[0].h / 2],
		[1.55, pins[1].x + pins[1].w / 2, pins[1].y + pins[1].h / 2],
		[1.45, pins[2].x + pins[2].w / 2, pins[2].y + pins[2].h / 2],
		[1.6, pins[2].x + pins[2].w / 2, pins[2].y + pins[2].h / 2],
	];
	const lerp = (i: number) => interpolate(t, keys, cams.map((c) => c[i]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const s = lerp(0);
	const cx = lerp(1);
	const cy = lerp(2);
	const str = interpolate(t, [0.2, 1.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const a = pinPt(0);
	const b = pinPt(1);
	const c = pinPt(2);
	const L1 = Math.hypot(b[0] - a[0], b[1] - a[1]);
	const L2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
	const L3 = Math.hypot(a[0] - c[0], a[1] - c[1]);
	const tot = L1 + L2 + L3;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<AbsoluteFill style={{transform: `translate(${540 - cx}px, ${960 - cy}px) scale(${s})`, transformOrigin: `${cx}px ${cy}px`}}>
				<Img src={img('i16')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.85)'}} />
				{pins.map((p, k) => (
					<div key={k} style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, background: '#f7f3ea', padding: 14, boxSizing: 'border-box', transform: `rotate(${p.rot}deg)`, boxShadow: '0 14px 30px rgba(0,0,0,0.55)'}}>
						<Img src={img(p.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					</div>
				))}
				<svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
					<path
						d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} L${a[0]} ${a[1]}`}
						stroke="#c0161f"
						strokeWidth={5}
						fill="none"
						strokeDasharray={tot}
						strokeDashoffset={tot * (1 - str)}
						style={{filter: 'drop-shadow(0 4px 3px rgba(0,0,0,0.5))'}}
					/>
					{[a, b, c].map((p, k) => (
						<circle key={k} cx={p[0]} cy={p[1]} r={16} fill="#d01822" stroke="#7a0b10" strokeWidth={3} />
					))}
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// opening: hand on a closed folder, CONFIDENCIAL stamp hits on «calada», then the folder opens
const Opening: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const z = interpolate(t, [0, 2.62], [1.12, 1.0]);
	const playing = t >= 1.95;
	const stampOp = interpolate(t, [1.95, 2.25], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{transform: `scale(${z})`}}>
			{playing ? (
				<Sequence from={F(1.95)} layout="none">
					<OffthreadVideo src={vid('d01')} muted startFrom={F(0.5)} playbackRate={1.7} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.06) saturate(0.85) sepia(0.12)'}} />
				</Sequence>
			) : (
				<OffthreadVideo src={vid('d01')} muted startFrom={F(0.15)} playbackRate={0.12} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.06) saturate(0.85) sepia(0.12)'}} />
			)}
			<div style={{opacity: stampOp}}>
				<Stamp text="CONFIDENCIAL" at={1.64} x={420} y={930} rot={-14} size={104} />
			</div>
		</AbsoluteFill>
	);
};

// ---------- timeline ----------
type Tr = 'turn' | 'glitch' | 'cut';
type Shot = {at: number; tr: Tr; el: (len: number, t0: number) => React.ReactNode};
const P = (src: string, o: Partial<{land: boolean; rot: number; marks: Mark[]; zoomTo: [number, number]}> = {}) => (len: number, t0: number) => (
	<Photo src={src} len={len} t0={t0} {...o} />
);
const V = (src: string, from: number, rate = 1) => (len: number) => <Clip src={src} from={from} len={len} rate={rate} />;

const SHOTS: Shot[] = [
	{at: 0, tr: 'cut', el: () => <Opening />},
	{at: 2.62, tr: 'turn', el: P('i01', {rot: -1.5, marks: [{at: 4.2, x: 430, y: 520, r: 150}]})},
	{at: 4.86, tr: 'glitch', el: V('d02', 2.6)},
	{at: 6.9, tr: 'turn', el: P('i02', {rot: 2, marks: [{at: 8.86, x: 325, y: 560, r: 120}], zoomTo: [40, 45]})},
	{at: 9.76, tr: 'glitch', el: V('d03', 0.2, 1.2)},
	{at: 12.72, tr: 'turn', el: P('i03', {land: true, rot: -2.5})},
	{at: 14.36, tr: 'cut', el: P('i04', {land: true, rot: 2})},
	{at: 15.42, tr: 'turn', el: P('i14', {land: true, rot: -1.5})},
	{at: 17.58, tr: 'glitch', el: V('d04', 0.3)},
	{at: 20.34, tr: 'turn', el: P('i05', {land: true, rot: 1.5})},
	{at: 21.42, tr: 'cut', el: V('d05', 0.8)},
	{at: 23.06, tr: 'glitch', el: V('d06', 0.6, 1.3)},
	{at: 24.8, tr: 'turn', el: P('i06', {land: true, rot: -2, marks: [{at: 25.2, x: 230, y: 290, r: 120}]})},
	{at: 26.08, tr: 'glitch', el: V('d11', 0.6, 1.2)},
	{at: 27.58, tr: 'turn', el: (len) => <Calendar len={len} />},
	{at: 29.58, tr: 'turn', el: P('i07', {rot: 2, zoomTo: [55, 45]})},
	{at: 31.46, tr: 'glitch', el: V('d12', 0.5)},
	{at: 33.0, tr: 'turn', el: (len, t0) => <Checklist len={len} t0={t0} />},
	{at: 36.02, tr: 'turn', el: P('i13', {land: true, rot: -1.5})},
	{at: 38.4, tr: 'glitch', el: V('d09', 0.8, 1.1)},
	{at: 40.44, tr: 'turn', el: P('i02', {rot: -2.5, marks: [{at: 40.9, x: 325, y: 560, r: 120}], zoomTo: [45, 55]})},
	{at: 41.72, tr: 'glitch', el: V('d10', 0.5)},
	{at: 43.64, tr: 'cut', el: V('d14', 1.2)},
	{at: 45.26, tr: 'glitch', el: V('d02', 3.3)},
	{at: 46.8, tr: 'turn', el: V('d08', 0.6)},
	{at: 48.76, tr: 'glitch', el: V('d03', 2.4, 1.2)},
	{at: 50.86, tr: 'turn', el: (len) => <Clippings len={len} heads={['Remédio, suplemento e dieta: o que ficou de fora', 'O que ninguém te mostrou sobre a próstata']} />},
	{at: 52.92, tr: 'glitch', el: V('d09', 0.2, 1.1)},
	{at: 54.68, tr: 'turn', el: P('i08', {rot: -2})},
	{at: 56.08, tr: 'cut', el: P('i09', {land: true, rot: 2})},
	{at: 57.34, tr: 'cut', el: P('i10', {rot: -1.5})},
	{at: 58.74, tr: 'glitch', el: P('i01', {rot: 2, marks: [{at: 59.0, x: 520, y: 700, r: 130}], zoomTo: [55, 55]})},
	{at: 60.18, tr: 'turn', el: (len) => <Board len={len} />},
	{at: 63.14, tr: 'glitch', el: V('d04', 2.4)},
	{at: 65.58, tr: 'turn', el: (len) => <Clippings len={len} heads={['Problema de próstata volta a preocupar homens', 'Jato fraco: por que ele sempre volta?', 'A pergunta que ninguém responde']} />},
	{at: 68.64, tr: 'turn', el: P('i12', {land: true, rot: -2})},
	{at: 71.26, tr: 'glitch', el: P('i03', {land: true, rot: 2, marks: [{at: 71.98, x: 330, y: 230, r: 150}]})},
	{at: 73.5, tr: 'cut', el: V('d11', 2.4)},
	{at: 75.48, tr: 'turn', el: P('i13', {land: true, rot: 2, zoomTo: [55, 50]})},
	{at: 78.28, tr: 'turn', el: V('d13', 0.3, 1.1)},
];

const TURN = 0.32;
const GLITCH = 0.2;

const Transition: React.FC<{tr: Tr; children: React.ReactNode}> = ({tr, children}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	if (tr === 'turn' && t < TURN) {
		const p = interpolate(t, [0, TURN], [0, 1]);
		const e = 1 - Math.pow(1 - p, 3);
		return (
			<AbsoluteFill style={{perspective: 1800}}>
				<AbsoluteFill style={{transform: `rotateY(${-95 * (1 - e)}deg)`, transformOrigin: '0% 50%', boxShadow: '-30px 0 60px rgba(0,0,0,0.6)'}}>
					{children}
					<AbsoluteFill style={{background: `rgba(0,0,0,${0.5 * (1 - e)})`}} />
				</AbsoluteFill>
			</AbsoluteFill>
		);
	}
	if (tr === 'glitch' && t < GLITCH) {
		const r = (s: string) => random(`${s}${f}`);
		const dx = (r('x') - 0.5) * 70;
		const band = 300 + r('b') * 1100;
		return (
			<AbsoluteFill>
				<AbsoluteFill style={{transform: `translateX(${dx}px)`, filter: `hue-rotate(${r('h') * 90}deg) saturate(1.6)`}}>{children}</AbsoluteFill>
				<AbsoluteFill style={{clipPath: `inset(${band}px 0 ${1920 - band - 140}px 0)`, transform: `translateX(${-dx * 2}px)`, mixBlendMode: 'screen', opacity: 0.85}}>
					{children}
				</AbsoluteFill>
				<AbsoluteFill style={{background: `repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 2px, rgba(0,0,0,0) 2px 6px)`}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: r('w') * 1800, height: 24 + r('v') * 40, background: r('c') > 0.5 ? 'rgba(255,0,60,0.45)' : 'rgba(0,255,230,0.4)'}} />
			</AbsoluteFill>
		);
	}
	return <AbsoluteFill>{children}</AbsoluteFill>;
};

// ---------- captions: typewriter on a paper strip ----------
const Caption: React.FC<{text: string; len: number; k: number}> = ({text, len, k}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const chars = Math.floor(interpolate(t, [0, Math.min(0.55, len * 0.5)], [0, text.length], {extrapolateRight: 'clamp'}));
	const tokens = text.split(' ');
	// one keyword per phrase: the longest flagged word
	let keyIdx = -1;
	tokens.forEach((tk, i) => {
		if (isKey(tk) && (keyIdx < 0 || tk.length > tokens[keyIdx].length)) keyIdx = i;
	});
	const op = interpolate(t, [len - 0.12, len], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	let used = 0;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center', opacity: op}}>
			<div
				style={{
					maxWidth: 900,
					background: '#f2ead8',
					padding: '20px 34px 22px',
					transform: `rotate(${k % 2 ? 1 : -1}deg)`,
					boxShadow: '0 10px 24px rgba(0,0,0,0.5)',
					fontFamily: 'B3Type',
					fontSize: 52,
					lineHeight: 1.32,
					color: '#141414',
					textAlign: 'center',
					clipPath: 'polygon(0 4%, 12% 0, 27% 3%, 45% 0, 63% 2.5%, 80% 0, 100% 3%, 99.4% 50%, 100% 97%, 84% 100%, 66% 97%, 48% 100%, 30% 97.5%, 14% 100%, 0 97%, 0.6% 50%)',
				}}
			>
				{tokens.map((tk, i) => {
					const start = used;
					used += tk.length + 1;
					const vis = Math.max(0, Math.min(tk.length, chars - start));
					const isK = i === keyIdx;
					const ul = isK ? interpolate(chars - start - tk.length, [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
					return (
						<React.Fragment key={i}>
						<span style={{position: 'relative', whiteSpace: 'nowrap', display: 'inline-block'}}>
							<span>{tk.slice(0, vis)}</span>
							<span style={{opacity: 0}}>{tk.slice(vis)}</span>
							{isK && ul > 0 ? (
								<div style={{position: 'absolute', left: -3, right: -3, bottom: 0, height: 5, borderRadius: 3, background: RED, transform: `rotate(-0.8deg) scaleX(${ul})`, transformOrigin: 'left center', opacity: 0.92}} />
							) : null}
						</span>
						{i < tokens.length - 1 ? ' ' : ''}
						</React.Fragment>
					);
				})}
			</div>
		</div>
	);
};

// ---------- end card, dossier style ----------
const DossierCard: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const inP = interpolate(t, [0, 0.35], [0, 1], {extrapolateRight: 'clamp'});
	const head = 'VEJA A APRESENTAÇÃO';
	const typed = Math.floor(interpolate(t, [0.3, 1.2], [0, head.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	const assista = t >= ASSISTA_AT - CARD_AT;
	const pulse = 1 + 0.03 * Math.sin(f / 5);
	return (
		<AbsoluteFill>
			<Desk />
			<div
				style={{
					position: 'absolute',
					left: 70,
					top: 150,
					width: 940,
					height: 1560,
					background: PAPER,
					transform: `rotate(-1deg) translateY(${(1 - inP) * 60}px)`,
					opacity: inP,
					boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
				}}
			>
				{/* clipped photo */}
				<div style={{position: 'absolute', left: 90, top: 90, width: 760, height: 560, background: '#f7f3ea', padding: 16, boxSizing: 'border-box', transform: 'rotate(2deg)', boxShadow: '0 12px 26px rgba(0,0,0,0.45)'}}>
					<div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}>
						<Img src={img('i05')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + t * 0.004})`}} />
						<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
							<div style={{width: 130, height: 130, borderRadius: 65, background: 'rgba(0,0,0,0.45)', border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								<div style={{marginLeft: 10, borderTop: '30px solid transparent', borderBottom: '30px solid transparent', borderLeft: '48px solid #fff'}} />
							</div>
						</AbsoluteFill>
					</div>
				</div>
				{/* paper clip */}
				<svg style={{position: 'absolute', left: 640, top: 40}} width={70} height={190} viewBox="0 0 70 190">
					<path d="M20 170 L20 30 A15 15 0 0 1 50 30 L50 150 A10 10 0 0 1 30 150 L30 50" stroke="#8b8f96" strokeWidth={7} fill="none" strokeLinecap="round" />
				</svg>
				<div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', fontFamily: 'B3Type', fontSize: 74, color: '#151515', letterSpacing: 2}}>
					{assista ? '' : head.slice(0, typed)}
				</div>
				<div style={{position: 'absolute', left: 120, right: 120, top: 860, height: 3, background: '#151515', opacity: 0.6}} />
				<div
					style={{
						position: 'absolute',
						left: 110,
						right: 110,
						top: 1000,
						height: 150,
						border: `7px solid ${RED}`,
						borderRadius: 14,
						color: RED,
						fontFamily: 'B3Anton',
						fontSize: 66,
						letterSpacing: 4,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						transform: `rotate(-1.5deg) scale(${pulse})`,
						background: 'rgba(179,20,28,0.06)',
					}}
				>
					TOQUE NO BOTÃO ABAIXO
				</div>
				<svg style={{position: 'absolute', left: 420, top: 1220 + 10 * Math.sin(f / 7)}} width={100} height={200} viewBox="0 0 100 200">
					<path d="M50 10 C 40 60, 60 110, 50 170 M22 140 L50 178 L80 138" stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			</div>
			<Stamp text="ASSISTA AGORA" at={ASSISTA_AT - CARD_AT} x={560} y={930} rot={-9} size={118} />
		</AbsoluteFill>
	);
};

// ---------- sfx ----------
type Fx = {at: number; s: string; v: number; len?: number};
const SFX: Fx[] = [];
SHOTS.forEach((s) => {
	if (s.tr === 'turn') SFX.push({at: s.at - 0.05, s: 'page.mp3', v: 0.55});
	if (s.tr === 'glitch') SFX.push({at: s.at - 0.02, s: 'glitch.mp3', v: 0.32});
});
PHRASES.forEach(([st]) => SFX.push({at: st, s: 'typeburst.wav', v: 0.22, len: 0.7}));
SFX.push({at: 1.6, s: 'stamp.wav', v: 0.9});
SFX.push({at: 23.4, s: 'crumple.mp3', v: 0.45});
SFX.push({at: 43.9, s: 'click.mp3', v: 0.6});
SFX.push({at: 44.0, s: 'flash.mp3', v: 0.5});
SFX.push({at: 28.6, s: 'ding.mp3', v: 0.25});
SFX.push({at: CARD_AT - 0.05, s: 'page.mp3', v: 0.6});
SFX.push({at: ASSISTA_AT - 0.03, s: 'stamp.wav', v: 0.9});
[33.28, 34.16, 35.3].forEach((a) => SFX.push({at: a, s: 'click.mp3', v: 0.4}));

const Flash: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const o = interpolate(t, [44.0, 44.05, 44.4], [0, 0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};

// film grain / vignette for the documentary look
const Grain: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
			<AbsoluteFill
				style={{
					opacity: 0.09,
					backgroundImage: `repeating-radial-gradient(circle at ${(f * 37) % 100}% ${(f * 53) % 100}%, #fff 0 1px, transparent 1px 3px)`,
					mixBlendMode: 'overlay',
				}}
			/>
		</>
	);
};

export const B8V3: React.FC = () => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SHOTS.map((s, k) => {
				const next = k + 1 < SHOTS.length ? SHOTS[k + 1].at : CARD_AT;
				const len = next - s.at;
				const extra = k + 1 < SHOTS.length && SHOTS[k + 1].tr === 'turn' ? TURN : 0.05;
				return (
					<Sequence key={k} from={F(s.at)} durationInFrames={F(next + extra) - F(s.at)}>
						<Transition tr={s.tr}>{s.el(len + extra, s.at)}</Transition>
					</Sequence>
				);
			})}
			<Sequence from={F(CARD_AT)}>
				<Transition tr="turn">
					<DossierCard />
				</Transition>
			</Sequence>
			<Flash />
			<Grain />
			{PHRASES.map(([st, txt], k) => {
				const en = phraseEnd(k, CARD_AT);
				return (
					<Sequence key={k} from={F(st)} durationInFrames={F(en) - F(st)}>
						<Caption text={txt} len={en - st} k={k} />
					</Sequence>
				);
			})}
			<Audio src={staticFile('b8v/base.mp3')} />
			{SFX.map((s, k) => (
				<Sequence key={k} from={Math.max(0, F(s.at))} durationInFrames={F(s.len ?? 1.6)}>
					<Audio src={staticFile(`b8v3/sfx/${s.s}`)} volume={s.v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
