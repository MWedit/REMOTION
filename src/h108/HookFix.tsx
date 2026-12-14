import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SANS} from '../troca/style';

// Hook fixes for H108 / H109 (VIC-KIT-VSL-RIP-CHACRAVO): only the hook is rendered here,
// the body is joined back from the editor's original file afterwards.
export const HF_FPS = 30;
export const H108_HOOK_FRAMES = 291; // body ("Eu já tinha tentado") starts at 9.70 s
export const H109_HOOK_FRAMES = 230; // body starts at 7.68 s
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const YEL = '#FFF200';

// H108: on-screen text on "depois que descobriram as farpas de plástico"
const Farpas: React.FC<{from: number; to: number}> = ({from, to}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const a = spring({frame: frame - from * fps, fps, config: {damping: 13, stiffness: 180}});
	const o = interpolate(frame, [to * fps - 5, to * fps], [1, 0], clamp);
	if (frame < from * fps || frame >= to * fps) return null;
	return (
		<div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
			<div
				style={{
					transform: `scale(${0.6 + 0.4 * a}) rotate(-2deg)`,
					background: YEL,
					color: '#111',
					fontFamily: SANS,
					fontWeight: 900,
					textAlign: 'center',
					padding: '18px 34px',
					borderRadius: 18,
					border: '5px solid #111',
					boxShadow: '0 12px 34px rgba(0,0,0,0.5)',
				}}
			>
				<div style={{fontSize: 76, lineHeight: 1.02, whiteSpace: 'nowrap'}}>FARPAS DE PLÁSTICO</div>
				<div style={{fontSize: 52, lineHeight: 1.2, marginTop: 6, letterSpacing: 2}}>· MICROPLÁSTICO ·</div>
			</div>
		</div>
	);
};

export const H108Hook: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<OffthreadVideo src={staticFile('h108/H108.mp4')} />
		<Farpas from={2.64} to={5.62} />
	</AbsoluteFill>
);

// H109: same hook visual; at "Olha o que eu fiz a respeito" the hand closes the jar
type W = [string, number, number];
const OLHA: W[][] = [
	[
		['OLHA', 6.06, 6.22],
		['O', 6.22, 6.34],
		['QUE', 6.34, 6.48],
	],
	[
		['EU', 6.38, 6.48],
		['FIZ', 6.48, 6.66],
		['A', 6.66, 6.78],
		['RESPEITO', 6.78, 7.6],
	],
];
const Cap: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / HF_FPS;
	const line = t < 6.48 ? OLHA[0] : OLHA[1];
	return (
		<div style={{position: 'absolute', top: 1360, left: 40, right: 40, display: 'flex', justifyContent: 'center', gap: '0 22px'}}>
			{line.map(([w, s], i) => {
				const active = t >= s && (i === line.length - 1 || t < line[i + 1][1]);
				return (
					<span
						key={i}
						style={{
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: 74,
							color: active ? YEL : '#fff',
							WebkitTextStroke: '8px #000',
							paintOrder: 'stroke fill',
							textShadow: '0 6px 0 #000',
						}}
					>
						{w}
					</span>
				);
			})}
		</div>
	);
};

const CLOSE_AT = 5.9; // cut to the new shot right before "Olha"
export const H109Hook: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<OffthreadVideo src={staticFile('h108/H109.mp4')} />
		<Sequence from={Math.round(CLOSE_AT * HF_FPS)}>
			<AbsoluteFill style={{background: '#000'}}>
				<OffthreadVideo src={staticFile('h108/close.mp4')} muted playbackRate={1.2} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
			<Sequence from={-Math.round(CLOSE_AT * HF_FPS)}>
				<Cap />
			</Sequence>
		</Sequence>
	</AbsoluteFill>
);
