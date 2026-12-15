import React from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SANS} from '../troca/style';

// News-style lower third for 16:9 videos, rendered on a transparent background.
const ANTON = 'LTAnton';
if (typeof document !== 'undefined') {
	const h = delayRender('anton');
	new FontFace(ANTON, `url(${staticFile('fonts/anton.ttf')})`).load().then((f) => {
		document.fonts.add(f);
		continueRender(h);
	});
}

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const NAVY = '#0B2A5B';
const BLUE = '#1E6FE0';
const RED = '#D71920';

export type LowerThirdProps = {name: string; role: string};

export const LowerThird: React.FC<LowerThirdProps> = ({name, role}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const s = (d: number) => spring({frame: frame - d, fps, config: {damping: 200, stiffness: 160}});
	const out = interpolate(frame, [durationInFrames - 12, durationInFrames - 1], [0, 1], clamp);
	const a = s(0); // red tag
	const b = s(5); // white name plate
	const c = s(11); // blue role strip
	const t1 = s(10);
	const t2 = s(16);
	const shine = interpolate(frame, [22, 46], [-30, 130], clamp);
	return (
		<AbsoluteFill style={{background: 'transparent'}}>
			<div style={{position: 'absolute', left: 90, bottom: 110, transform: `translateX(${-out * 120}px)`, opacity: 1 - out}}>
				{/* red accent tag */}
				<div style={{position: 'absolute', left: 0, top: 0, width: 22, height: 168, background: RED, transform: `scaleY(${a})`, transformOrigin: 'bottom', boxShadow: '0 8px 24px rgba(0,0,0,.35)'}} />
				{/* name plate */}
				<div
					style={{
						marginLeft: 22,
						height: 96,
						background: '#fff',
						clipPath: `inset(0 ${(1 - b) * 100}% 0 0)`,
						display: 'flex',
						alignItems: 'center',
						padding: '0 46px 0 30px',
						boxShadow: '0 10px 30px rgba(0,0,0,.35)',
						position: 'relative',
						overflow: 'hidden',
					}}
				>
					<div style={{fontFamily: ANTON, fontSize: 64, color: NAVY, letterSpacing: 1, whiteSpace: 'nowrap', transform: `translateY(${(1 - t1) * 40}px)`, opacity: t1}}>{name}</div>
					<div style={{position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: 90, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)', transform: 'skewX(-20deg)'}} />
				</div>
				{/* role strip */}
				<div
					style={{
						marginLeft: 22,
						height: 72,
						display: 'inline-flex',
						alignItems: 'center',
						padding: '0 40px 0 30px',
						background: `linear-gradient(90deg, ${NAVY}, ${BLUE})`,
						clipPath: `inset(0 ${(1 - c) * 100}% 0 0)`,
						boxShadow: '0 10px 30px rgba(0,0,0,.35)',
					}}
				>
					<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', transform: `translateY(${(1 - t2) * 30}px)`, opacity: t2}}>{role}</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};
