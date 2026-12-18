import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Loop,
	OffthreadVideo,
	Sequence,
	continueRender,
	delayRender,
	interpolate,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {ASSISTA_AT, B8_FPS, BASE_LEN, CARD_AT, TIMER_LEN} from './B8V1';

const F = (s: number) => Math.round(s * B8_FPS);
export const b8v2Duration = F(BASE_LEN + TIMER_LEN);

const fontHandle = delayRender('b8v2-fonts');
Promise.all([
	new FontFace('B8Serif', `url(${staticFile('fonts/playfair-var.ttf')})`, {weight: '400 900'}).load(),
	new FontFace('B8SerifIt', `url(${staticFile('fonts/playfair-italic-var.ttf')})`, {weight: '400 900', style: 'italic'}).load(),
]).then((fs) => {
	fs.forEach((f) => document.fonts.add(f));
	continueRender(fontHandle);
});

const GOLD_AT = 28.6; // "segunda semana"

// [start(s), clip, source start(s) in the 50% slow-motion clip, move, transition-in ('d' dissolve | 'b' via black)]
type Move = 'in' | 'out' | 'left' | 'right' | 'up' | 'hand';
type S = [number, string, number, Move, 'd' | 'b'];
const SHOTS: S[] = [
	[0.0, 'e01', 0.0, 'in', 'b'],
	[4.2, 'e02', 0.5, 'in', 'd'],
	[7.2, 'e26', 0.5, 'left', 'd'],
	[9.76, 'e04', 0.5, 'right', 'b'],
	[13.2, 'e05', 2.0, 'in', 'd'],
	[15.42, 'e06', 1.0, 'out', 'd'],
	[18.74, 'e07', 0.0, 'in', 'd'],
	[23.06, 'e08', 1.0, 'in', 'b'],
	[26.08, 'e09', 1.5, 'up', 'd'],
	[28.6, 'e10', 0.5, 'in', 'd'],
	[31.46, 'e11', 1.0, 'right', 'd'],
	[35.0, 'e12', 1.0, 'left', 'd'],
	[37.2, 'e13', 1.0, 'in', 'd'],
	[40.44, 'e14', 0.5, 'in', 'b'],
	[43.64, 'e15', 1.0, 'right', 'd'],
	[46.8, 'e16', 1.2, 'in', 'd'],
	[48.76, 'e17', 0.5, 'left', 'b'],
	[52.92, 'e18', 1.0, 'in', 'd'],
	[56.28, 'e19', 0.5, 'up', 'd'],
	[60.18, 'e20', 0.5, 'in', 'b'],
	[63.56, 'e21', 1.0, 'right', 'd'],
	[67.56, 'e22', 0.5, 'in', 'd'],
	[71.26, 'e23', 0.0, 'out', 'd'],
	[75.48, 'e24', 0.5, 'in', 'b'],
	[78.28, 'e25', 1.0, 'up', 'd'],
];

const DISS = 0.45; // half-length of cross dissolve
const DIP = 0.45; // fade to / from black

const PHRASES: [number, string][] = [
	[0.0, 'A indústria da próstata tá calada,'],
	[2.62, 'mas depois que descobriram as farpas de plástico,'],
	[5.88, 'nenhum homem precisa mais adivinhar'],
	[7.72, 'o que tá sufocando o jato dele.'],
	[9.76, 'Eu já tinha tentado de tudo pela minha próstata,'],
	[12.72, 'remédio, suplemento, até dieta,'],
	[15.42, 'quando o especialista que me acompanha'],
	[17.12, 'apareceu com a única coisa'],
	[18.74, 'que nada disso alcança,'],
	[20.34, 'um chá de cravo'],
	[21.42, 'que ele vinha estudando em silêncio.'],
	[23.06, 'Na hora eu pensei que ele tinha pirado,'],
	[24.8, 'mas eu tava desesperado'],
	[26.08, 'e fiz do jeito que ele mostrou,'],
	[27.58, 'e quando chegou a segunda semana,'],
	[29.58, 'o meu jato saiu com mais pressão'],
	[31.46, 'do que eu sentia há anos,'],
	[33.0, 'sem dor, sem ardência'],
	[34.74, 'e sem pinga-pinga,'],
	[36.02, 'e nessa mesma semana'],
	[37.2, 'eu dormi direto'],
	[38.4, 'pela primeira vez em meses.'],
	[40.44, 'Quem anda com o jato fraco'],
	[41.72, 'ou com a vontade na cama lá embaixo'],
	[43.64, 'pode dar uma chance a isso hoje'],
	[45.26, 'e tirar a própria conclusão.'],
	[46.8, 'Toca no botão agora pra ver o vídeo.'],
	[48.76, 'Ele pode te mostrar o que'],
	[50.02, 'remédio, suplemento e dieta nunca mostraram.'],
	[52.92, 'E dentro do vídeo você vai descobrir'],
	[54.68, 'o que o desodorante,'],
	[56.08, 'a comida industrializada'],
	[57.34, 'e até a água mineral'],
	[58.74, 'deixam na próstata.'],
	[60.18, 'Por que as farpas de plástico'],
	[61.54, 'ficaram escondidas por anos'],
	[63.14, 'e quem finalmente deu nome a elas?'],
	[65.58, 'A pergunta sobre o problema de próstata'],
	[67.56, 'que sempre volta'],
	[68.64, 'e que ninguém do ramo ganha pra responder.'],
	[71.26, 'E por que o remédio só relaxa o músculo'],
	[73.5, 'e a próstata continua crescendo?'],
	[75.48, 'Pode ser a sua chance'],
	[76.72, 'de dormir a noite inteira'],
	[78.28, 'e voltar a se sentir você mesmo.'],
];

const moveTransform = (m: Move, p: number) => {
	switch (m) {
		case 'in':
			return `scale(${1.04 + 0.09 * p})`;
		case 'out':
			return `scale(${1.13 - 0.09 * p})`;
		case 'left':
			return `scale(1.12) translateX(${30 - 60 * p}px)`;
		case 'right':
			return `scale(1.12) translateX(${-30 + 60 * p}px)`;
		case 'up':
			return `scale(1.12) translateY(${36 - 72 * p}px)`;
		case 'hand':
			// tight on the hand on the sill — keeps the head out of frame
			return `scale(${2.05 + 0.1 * p})`;
	}
};

const Shot: React.FC<{clip: string; src: number; move: Move; len: number; inLen: number; outLen: number; outBlack: boolean; inBlack: boolean}> = ({
	clip,
	src,
	move,
	len,
	inLen,
	outLen,
	inBlack,
	outBlack,
}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const p = interpolate(t, [0, len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const opIn = inLen > 0 ? interpolate(t, [0, inLen], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
	const opOut = outBlack ? interpolate(t, [len - outLen, len], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
	const ease = (x: number) => x * x * (3 - 2 * x);
	return (
		<AbsoluteFill style={{overflow: 'hidden', opacity: (inBlack ? ease(opIn) : opIn) * opOut}}>
			<AbsoluteFill style={{transform: moveTransform(move, ease(p)), transformOrigin: move === 'hand' ? '86% 88%' : '50% 50%'}}>
				<OffthreadVideo src={staticFile(`b8v/e/${clip}.mp4`)} muted startFrom={F(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// colour grade: cold blue dawn -> warm golden sunrise
const Grade: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const warm = interpolate(t, [GOLD_AT - 0.6, GOLD_AT + 1.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<>
			<AbsoluteFill style={{background: '#1d3f78', mixBlendMode: 'soft-light', opacity: 0.55 * (1 - warm)}} />
			<AbsoluteFill style={{background: '#ffb35a', mixBlendMode: 'soft-light', opacity: 0.35 * warm}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
			{/* letterbox-ish top/bottom shade for the cinematic feel */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.62) 80%, rgba(0,0,0,0.7) 100%)'}} />
		</>
	);
};

const Caption: React.FC<{text: string; len: number}> = ({text, len}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const op = Math.min(
		interpolate(t, [0, 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
		interpolate(t, [len - 0.22, len], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
	);
	const y = interpolate(t, [0, 0.5], [10, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', left: 110, right: 110, top: 1396, display: 'flex', justifyContent: 'center', opacity: op, transform: `translateY(${y}px)`}}>
			<div
				style={{
					fontFamily: 'B8Serif',
					fontWeight: 500,
					fontSize: 52,
					lineHeight: 1.3,
					color: '#fbf7ef',
					textAlign: 'center',
					letterSpacing: 0.3,
					textShadow: '0 2px 14px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.6)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

// ---------- end card + countdown, cinematic style ----------
const CREAM = '#f6ead2';
const GOLD = '#e6b467';

const CineCard: React.FC<{timer?: boolean}> = ({timer}) => {
	const f = useCurrentFrame();
	const t = f / B8_FPS;
	const inP = timer ? 1 : interpolate(t, [0, 0.9], [0, 1], {extrapolateRight: 'clamp'});
	const assista = !timer && t >= ASSISTA_AT - CARD_AT;
	const sw = assista ? interpolate(t - (ASSISTA_AT - CARD_AT), [0, 0.6], [0, 1], {extrapolateRight: 'clamp'}) : 1;
	const remain = Math.max(0, TIMER_LEN - Math.floor(t));
	const mm = String(Math.floor(remain / 60)).padStart(2, '0');
	const ss = String(remain % 60).padStart(2, '0');
	const breathe = 0.5 + 0.5 * Math.sin(f / 18);
	return (
		<AbsoluteFill style={{background: '#0d0907', opacity: inP}}>
			{/* blurred sunrise behind */}
			<AbsoluteFill style={{filter: 'blur(26px) brightness(0.42) saturate(1.2)', transform: 'scale(1.15)'}}>
				<Loop durationInFrames={F(9.5)}>
					<OffthreadVideo src={staticFile('b8v/e/e25.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</Loop>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(40,22,10,0) 0%, rgba(10,6,4,0.75) 100%)'}} />
			<div
				style={{
					position: 'absolute',
					left: 98,
					top: timer ? 180 : 236,
					width: 884,
					height: 532,
					borderRadius: 10,
					overflow: 'hidden',
					border: `1.5px solid rgba(230,180,103,0.7)`,
					boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
					transform: `translateY(${(1 - inP) * 30}px)`,
				}}
			>
				<Loop durationInFrames={F(9.5)}>
					<OffthreadVideo src={staticFile('b8v/e/e07.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 62%'}} />
				</Loop>
				<AbsoluteFill style={{background: '#ffb35a', mixBlendMode: 'soft-light', opacity: 0.3}} />
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
					<div style={{width: 120, height: 120, borderRadius: 60, border: '2px solid rgba(255,245,225,0.9)', background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<div style={{marginLeft: 9, width: 0, height: 0, borderTop: '26px solid transparent', borderBottom: '26px solid transparent', borderLeft: '42px solid #fff6e6'}} />
					</div>
				</AbsoluteFill>
				<div style={{position: 'absolute', left: 44, right: 44, bottom: 34, height: 3, background: 'rgba(255,255,255,0.3)'}}>
					<div style={{width: `${timer ? 100 - (remain / TIMER_LEN) * 100 : 8}%`, height: '100%', background: GOLD}} />
				</div>
			</div>
			{timer ? (
				<div style={{position: 'absolute', top: 800, left: 0, right: 0, textAlign: 'center'}}>
					<div style={{fontFamily: 'B8SerifIt', fontStyle: 'italic', fontSize: 50, color: CREAM, letterSpacing: 1}}>a apresentação sai do ar em</div>
					<div style={{marginTop: 6, fontFamily: 'B8Serif', fontWeight: 500, fontSize: 210, color: GOLD, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1}}>
						{mm}:{ss}
					</div>
				</div>
			) : (
				<div style={{position: 'absolute', top: 850, left: 0, right: 0, textAlign: 'center', opacity: sw}}>
					<div style={{fontFamily: 'B8SerifIt', fontStyle: 'italic', fontSize: assista ? 84 : 66, color: CREAM, lineHeight: 1.1}}>{assista ? 'Assista' : 'Veja a'}</div>
					<div style={{fontFamily: 'B8Serif', fontWeight: 600, fontSize: assista ? 124 : 82, color: GOLD, letterSpacing: 6, lineHeight: 1.1}}>{assista ? 'AGORA' : 'APRESENTAÇÃO'}</div>
				</div>
			)}
			<div style={{position: 'absolute', left: 340, right: 340, top: timer ? 1176 : 1176, height: 1, background: `rgba(230,180,103,${0.4 + 0.4 * breathe})`}} />
			<div
				style={{
					position: 'absolute',
					left: 120,
					right: 120,
					top: 1270,
					height: 132,
					borderRadius: 66,
					border: `2px solid ${GOLD}`,
					background: 'linear-gradient(180deg, rgba(230,180,103,0.28), rgba(120,70,25,0.35))',
					boxShadow: `0 0 ${30 + 30 * breathe}px rgba(230,180,103,${0.25 + 0.2 * breathe})`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				<div style={{fontFamily: 'B8Serif', fontWeight: 600, color: '#fff6e6', fontSize: 46, letterSpacing: 4}}>TOQUE NO BOTÃO ABAIXO</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1470 + 10 * Math.sin(f / 12), display: 'flex', justifyContent: 'center', opacity: 0.6 + 0.4 * breathe}}>
				<svg width="70" height="110" viewBox="0 0 70 110">
					<path d="M35 6 L35 96 M12 74 L35 98 L58 74" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			</div>
		</AbsoluteFill>
	);
};

// ---------- ambience ----------
type Fx = {at: number; s: string; v: number; len: number; loop?: number; fadeIn?: number; fadeOut?: number};
const AMB: Fx[] = [
	{at: 0, s: 'drone.mp3', v: 0.16, len: GOLD_AT + 1, loop: 9.2, fadeIn: 1, fadeOut: 2},
	{at: 0.0, s: 'clock.mp3', v: 0.12, len: 9.6, loop: 7.7, fadeIn: 0.8, fadeOut: 1},
	{at: 4.3, s: 'breath.mp3', v: 0.22, len: 3.4},
	{at: 7.2, s: 'tick.mp3', v: 0.22, len: 2.6, fadeOut: 0.5},
	{at: 23.3, s: 'breath.mp3', v: 0.2, len: 3.4},
	{at: 26.08, s: 'kettle.wav', v: 0.32, len: 3.0, fadeOut: 0.6},
	{at: GOLD_AT - 0.5, s: 'birds2.mp3', v: 0.13, len: CARD_AT - GOLD_AT + 1.2, loop: 12.4, fadeIn: 2.5, fadeOut: 1.5},
	{at: 67.56, s: 'clock.mp3', v: 0.16, len: 3.7, fadeIn: 0.4, fadeOut: 0.5},
	{at: CARD_AT - 0.6, s: 'softwhoosh.mp3', v: 0.3, len: 2.5},
];
// soft swell at every fade through black
SHOTS.forEach((s, k) => {
	if (k > 0 && s[4] === 'b') AMB.push({at: s[0] - 0.5, s: 'softwhoosh.mp3', v: 0.2, len: 2.5});
});

const AmbClip: React.FC<Fx> = ({s, v, len, loop, fadeIn = 0, fadeOut = 0}) => {
	const vol = (fr: number) => {
		const t = fr / B8_FPS;
		let g = v;
		if (fadeIn > 0) g *= Math.min(1, t / fadeIn);
		if (fadeOut > 0) g *= Math.min(1, Math.max(0, (len - t) / fadeOut));
		return g;
	};
	if (loop) {
		// volume needs absolute time in the bed; wrap each loop iteration
		const n = Math.ceil(len / loop);
		return (
			<>
				{Array.from({length: n}).map((_, i) => (
					<Sequence key={i} from={F(i * loop)} durationInFrames={F(Math.min(loop, len - i * loop))}>
						<Audio src={staticFile(`b8v/sfx/${s}`)} volume={(fr) => vol(fr + F(i * loop))} />
					</Sequence>
				))}
			</>
		);
	}
	return <Audio src={staticFile(`b8v/sfx/${s}`)} volume={vol} />;
};

export const B8V2: React.FC<{captions: boolean}> = ({captions}) => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SHOTS.map((sh, k) => {
				const start = sh[0];
				const next = k + 1 < SHOTS.length ? SHOTS[k + 1] : null;
				const end = next ? next[0] : CARD_AT;
				const inBlack = sh[4] === 'b';
				const outBlack = next ? next[4] === 'b' : false;
				const from = inBlack ? start : start - DISS;
				const to = next && !outBlack ? end + DISS : end;
				const inLen = k === 0 ? 0.8 : inBlack ? DIP : 2 * DISS;
				return (
					<Sequence key={k} from={F(from)} durationInFrames={F(to) - F(from)}>
						<Shot clip={sh[1]} src={sh[2]} move={sh[3]} len={to - from} inLen={inLen} outLen={DIP} inBlack={inBlack} outBlack={outBlack} />
					</Sequence>
				);
			})}
			<Sequence durationInFrames={F(CARD_AT + 1)}>
				<Grade />
			</Sequence>
			{captions
				? PHRASES.map(([st, txt], k) => {
						const en = k + 1 < PHRASES.length ? PHRASES[k + 1][0] : CARD_AT;
						return (
							<Sequence key={k} from={F(st)} durationInFrames={F(en) - F(st)}>
								<Caption text={txt} len={en - st} />
							</Sequence>
						);
					})
				: null}
			<Sequence from={F(CARD_AT)} durationInFrames={F(BASE_LEN - CARD_AT)}>
				<CineCard />
			</Sequence>
			<Sequence from={F(BASE_LEN)}>
				<CineCard timer />
			</Sequence>
			<Sequence durationInFrames={F(BASE_LEN)}>
				<Audio src={staticFile('b8v/base.mp3')} />
			</Sequence>
			{AMB.map((a, k) => (
				<Sequence key={k} from={F(a.at)} durationInFrames={F(a.len)}>
					<AmbClip {...a} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};

export const B8V2Com: React.FC = () => <B8V2 captions />;
export const B8V2Sem: React.FC = () => <B8V2 captions={false} />;
