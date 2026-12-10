import React from 'react';
import {
	AbsoluteFill,
	Audio,
	interpolate,
	OffthreadVideo,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {GOLD_GRAD, SANS} from '../troca/style';

// Hooks for the H120B8 "v3 LITERAL" villain VSL. Rendered at the base's own
// format (720x1280 @ 24 fps) so they can be butted onto the untouched base.
export const HV_FPS = 24;
const s = (sec: number) => Math.round(sec * HV_FPS);

const pop = (frame: number, fps: number, at: number) =>
	spring({frame: frame - at, fps, config: {damping: 13, stiffness: 170, mass: 0.7}});

const GoldText: React.FC<{size: number; children: React.ReactNode}> = ({size, children}) => (
	<div
		style={{
			fontFamily: SANS,
			fontWeight: 900,
			fontSize: size,
			lineHeight: 1.02,
			letterSpacing: -1,
			textAlign: 'center',
			background: GOLD_GRAD,
			WebkitBackgroundClip: 'text',
			color: 'transparent',
			filter: 'drop-shadow(0 4px 0 #5a1208) drop-shadow(0 8px 18px rgba(0,0,0,0.75))',
		}}
	>
		{children}
	</div>
);

// ---------- DEMANDA 1 · H1205: candle + «SOBE MAS NÃO FICA?» + timer 0:30 ----------
export const H1205_DURATION = s(5.5);

const Timer: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const k = pop(frame, fps, 3);
	const pulse = 1 + 0.05 * Math.max(0, Math.sin((frame / fps) * Math.PI * 2));
	return (
		<div
			style={{
				position: 'absolute',
				top: 46,
				right: 34,
				transform: `scale(${k * pulse})`,
				transformOrigin: 'top right',
				display: 'flex',
				alignItems: 'center',
				gap: 10,
				padding: '10px 22px 10px 14px',
				borderRadius: 999,
				background: 'rgba(20,4,4,0.72)',
				border: '3px solid #EDC16B',
				boxShadow: '0 0 22px rgba(237,193,107,0.45)',
			}}
		>
			<svg width="44" height="48" viewBox="0 0 44 48">
				<rect x="16" y="0" width="12" height="6" rx="2" fill="#EDC16B" />
				<circle cx="22" cy="28" r="17" fill="none" stroke="#EDC16B" strokeWidth="4.5" />
				<line
					x1="22"
					y1="28"
					x2="22"
					y2="16"
					stroke="#fff"
					strokeWidth="4"
					strokeLinecap="round"
					transform={`rotate(${(frame / fps) * 360} 22 28)`}
				/>
			</svg>
			<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 52, color: '#fff', letterSpacing: 1}}>
				0:30
			</div>
		</div>
	);
};

export const HookH1205: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const k1 = pop(frame, fps, s(1.0)); // "sobe"
	const k2 = pop(frame, fps, s(1.7)); // "mas não fica"
	const shake = frame > s(1.75) && frame < s(2.2) ? Math.sin(frame * 2.3) * 4 : 0;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<OffthreadVideo
				src={staticFile('vilao/vela.mp4')}
				playbackRate={1.12}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover'}}
			/>
			<AbsoluteFill
				style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%)'}}
			/>
			<div
				style={{
					position: 'absolute',
					top: 150,
					left: 0,
					right: 0,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
				}}
			>
				<div style={{transform: `scale(${k1})`, opacity: Math.min(1, k1 * 1.5)}}>
					<GoldText size={96}>SOBE</GoldText>
				</div>
				<div
					style={{
						transform: `translateX(${shake}px) scale(${k2})`,
						opacity: Math.min(1, k2 * 1.5),
					}}
				>
					<GoldText size={74}>MAS NÃO FICA?</GoldText>
				</div>
			</div>
			<Timer />
			<Audio src={staticFile('vilao/voz_h1205.wav')} />
		</AbsoluteFill>
	);
};

// ---------- DEMANDA 2 · H193: 52-year-old man in the kitchen + «AOS 52» card ----------
export const H193_DURATION = s(7.1);

export const HookH193: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const k = pop(frame, fps, s(2.3)); // "aos 52"
	const out = interpolate(frame, [s(3.9), s(4.15)], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<OffthreadVideo
				src={staticFile('vilao/homem52.mp4')}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover'}}
			/>
			{frame >= s(2.3) && out > 0 ? (
				<div
					style={{
						position: 'absolute',
						top: 640,
						left: 0,
						right: 0,
						display: 'flex',
						justifyContent: 'center',
						opacity: out,
					}}
				>
					<div
						style={{
							transform: `scale(${k}) rotate(-4deg)`,
							padding: '6px 34px 12px',
							borderRadius: 22,
							background: 'rgba(25,10,4,0.78)',
							border: '4px solid #EDC16B',
							boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
						}}
					>
						<GoldText size={118}>AOS 52</GoldText>
					</div>
				</div>
			) : null}
			<Audio src={staticFile('vilao/voz_h193.wav')} />
		</AbsoluteFill>
	);
};

// ---------- H193 v2: new mature voice + more stable take, hook only (1080x1920 @ 24) ----------
export const H193V2_DURATION = s(8.1);

export const HookH193v2: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const k = pop(frame, fps, s(2.4)); // "aos 52"
	const out = interpolate(frame, [s(4.0), s(4.3)], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<OffthreadVideo
				src={staticFile('vilao/homem52_v2.mp4')}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover'}}
			/>
			{frame >= s(2.4) && out > 0 ? (
				<div
					style={{
						position: 'absolute',
						top: 960,
						left: 0,
						right: 0,
						display: 'flex',
						justifyContent: 'center',
						opacity: out,
					}}
				>
					<div
						style={{
							transform: `scale(${k}) rotate(-4deg)`,
							padding: '9px 50px 18px',
							borderRadius: 32,
							background: 'rgba(25,10,4,0.78)',
							border: '6px solid #EDC16B',
							boxShadow: '0 14px 44px rgba(0,0,0,0.6)',
						}}
					>
						<GoldText size={176}>AOS 52</GoldText>
					</div>
				</div>
			) : null}
			<Audio src={staticFile('vilao/voz_h193_v2.wav')} />
		</AbsoluteFill>
	);
};

// ---------- H193 v3: native lip-sync take (voice converted), hook only (1080x1920 @ 24) ----------
export const H193V3_DURATION = s(7.6);

export const HookH193v3: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const k = pop(frame, fps, s(2.26)); // "aos 52"
	const out = interpolate(frame, [s(3.75), s(4.05)], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<OffthreadVideo
				src={staticFile('vilao/homem52_v3.mp4')}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover'}}
			/>
			{frame >= s(2.26) && out > 0 ? (
				<div
					style={{
						position: 'absolute',
						top: 1230,
						left: 0,
						right: 0,
						display: 'flex',
						justifyContent: 'center',
						opacity: out,
					}}
				>
					<div
						style={{
							transform: `scale(${k}) rotate(-4deg)`,
							padding: '9px 50px 18px',
							borderRadius: 32,
							background: 'rgba(25,10,4,0.78)',
							border: '6px solid #EDC16B',
							boxShadow: '0 14px 44px rgba(0,0,0,0.6)',
						}}
					>
						<GoldText size={176}>AOS 52</GoldText>
					</div>
				</div>
			) : null}
			<Audio src={staticFile('vilao/voz_h193_v3.wav')} />
		</AbsoluteFill>
	);
};
