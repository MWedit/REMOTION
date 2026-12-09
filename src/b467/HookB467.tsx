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
import {SANS} from '../foia/theme';
import {Captions} from './BodyB467';
import {HOOK_WORDS} from './hookCaptions';

export const HOOKS = {
	H1395: {texto: 'NÃO ERA O PSA', dur: 7.81},
	H1396: {texto: 'QUASE UM COPO PARADO', dur: 8.44},
	H1397: {texto: 'A LINHA QUE QUASE NINGUÉM LÊ', dur: 8.44},
} as const;

export type HookId = keyof typeof HOOKS;

export const hookFrames = (id: HookId) => Math.ceil(HOOKS[id].dur * 30);

const OnScreenText: React.FC<{texto: string}> = ({texto}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = spring({frame, fps, config: {damping: 200}, durationInFrames: 12});
	return (
		<AbsoluteFill style={{alignItems: 'center', paddingTop: 230}}>
			<div
				style={{
					maxWidth: 900,
					padding: '18px 34px',
					background: 'white',
					color: '#111',
					borderRadius: 18,
					fontFamily: SANS,
					fontWeight: 600,
					fontSize: 64,
					lineHeight: 1.15,
					textAlign: 'center',
					boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
					opacity: pop,
					transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
				}}
			>
				{texto}
			</div>
		</AbsoluteFill>
	);
};

export const HookB467: React.FC<{id: HookId; legenda: boolean}> = ({
	id,
	legenda,
}) => {
	return (
		<AbsoluteFill style={{background: 'black'}}>
			<OffthreadVideo
				src={staticFile(`b467/${id}.mp4`)}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover'}}
			/>
			<Audio src={staticFile(`b467/${id}.mp3`)} />
			<OnScreenText texto={HOOKS[id].texto} />
			{legenda ? <Captions words={HOOK_WORDS[id]} /> : null}
		</AbsoluteFill>
	);
};
