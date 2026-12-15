import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SANS} from '../troca/style';
import {H108_HOOK_FRAMES, H109_HOOK_FRAMES} from './HookFix';

// 16:9 hook-only versions of H108 / H109 built on the editor's horizontal take (take16.mp4),
// whose cuts (3.10 s, 6.73 s) match the vertical edit 1:1.
export {H108_HOOK_FRAMES as H108_16_FRAMES, H109_HOOK_FRAMES as H109_16_FRAMES};
const FPS = 30;
const YEL = '#FFF200';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type W = [string, number];
type Chunk = W[];

const C108: Chunk[] = [
	[['A', 0.0], ['INDÚSTRIA', 0.16], ['DA', 0.62]],
	[['PRÓSTATA', 0.74], ['TÁ', 1.34], ['CALADA', 1.56]],
	[['MAS', 2.4], ['DEPOIS', 2.64], ['QUE', 3.02]],
	[['DESCOBRIRAM', 3.2], ['AS', 3.64], ['FARPAS', 3.9]],
	[['DE', 4.44], ['PLÁSTICO', 4.6]],
	[['NENHUM', 5.52], ['HOMEM', 5.96]],
	[['PRECISA', 6.38], ['MAIS', 6.76], ['ADIVINHAR', 7.08]],
	[['O', 7.66], ['QUE', 7.74], ['TÁ', 7.84]],
	[['SUFOCANDO', 8.0]],
	[['O', 8.64], ['JATO', 8.74], ['DELE', 9.04]],
];
const C109: Chunk[] = [
	[['PESQUISADORES', 0.0], ['ACHARAM', 0.7]],
	[['MICROPLÁSTICO', 1.26]],
	[['DENTRO', 2.32], ['DE', 2.78], ['PRÓSTATAS', 3.04]],
	[['E', 4.12], ['NINGUÉM', 4.38]],
	[['NOS', 4.8], ['CONTOU', 5.04]],
	[['OLHA', 6.02], ['O', 6.22], ['QUE', 6.32]],
	[['EU', 6.38], ['FIZ', 6.48], ['A', 6.66], ['RESPEITO', 6.78]],
];

const Caps: React.FC<{chunks: Chunk[]}> = ({chunks}) => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	let ci = -1;
	for (let i = 0; i < chunks.length; i++) if (t >= chunks[i][0][1]) ci = i;
	if (ci < 0) return null;
	const line = chunks[ci];
	const pop = spring({frame: frame - Math.round(line[0][1] * FPS), fps: FPS, config: {damping: 14, stiffness: 220}});
	return (
		<div style={{position: 'absolute', bottom: 120, left: 60, right: 60, display: 'flex', justifyContent: 'center', gap: '0 22px', transform: `scale(${0.85 + 0.15 * pop})`}}>
			{line.map(([w, s], i) => {
				const active = t >= s && (i === line.length - 1 || t < line[i + 1][1]);
				return (
					<span
						key={i}
						style={{
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: 78,
							color: active ? YEL : '#fff',
							WebkitTextStroke: '9px #000',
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

const Farpas: React.FC<{from: number; to: number}> = ({from, to}) => {
	const frame = useCurrentFrame();
	const a = spring({frame: frame - from * FPS, fps: FPS, config: {damping: 13, stiffness: 180}});
	const o = interpolate(frame, [to * FPS - 5, to * FPS], [1, 0], clamp);
	if (frame < from * FPS || frame >= to * FPS) return null;
	return (
		<div style={{position: 'absolute', top: 90, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
			<div
				style={{
					transform: `scale(${0.6 + 0.4 * a}) rotate(-2deg)`,
					background: YEL,
					color: '#111',
					fontFamily: SANS,
					fontWeight: 900,
					textAlign: 'center',
					padding: '16px 40px',
					borderRadius: 18,
					border: '5px solid #111',
					boxShadow: '0 12px 34px rgba(0,0,0,0.5)',
				}}
			>
				<div style={{fontSize: 80, lineHeight: 1.02, whiteSpace: 'nowrap'}}>FARPAS DE PLÁSTICO</div>
				<div style={{fontSize: 52, lineHeight: 1.2, marginTop: 6, letterSpacing: 2}}>· MICROPLÁSTICO ·</div>
			</div>
		</div>
	);
};

const Take: React.FC = () => <OffthreadVideo src={staticFile('h108/take16.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />;

export const H108Hook16: React.FC<{captions?: boolean}> = ({captions = true}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<Take />
		<Farpas from={2.64} to={5.62} />
		{captions && <Caps chunks={C108} />}
		<Audio src={staticFile('h108/a108.m4a')} />
	</AbsoluteFill>
);

const CLOSE_AT = 5.9;
export const H109Hook16: React.FC<{captions?: boolean}> = ({captions = true}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<Take />
		<Sequence from={Math.round(CLOSE_AT * FPS)}>
			<OffthreadVideo src={staticFile('h108/close16.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		</Sequence>
		{captions && <Caps chunks={C109} />}
		<Audio src={staticFile('h108/a109.m4a')} />
	</AbsoluteFill>
);
