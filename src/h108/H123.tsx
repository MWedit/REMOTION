import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {SANS} from '../troca/style';

// H123 (POVO-SEM-PROSTATA): new hook in the exact look of "AD HOOK 2 REFERENCIA":
// presenter cut-out bottom-left over the island, yellow condensed headline on top,
// one white lowercase word at a time in the middle. Body is joined from the reference afterwards.
export const H123_FPS = 30;
export const H123_HOOK_FRAMES = 246; // new audio is 8.12 s
const HEAD = 'H123Anton';

const anton = delayRender('h123-font');
new FontFace(HEAD, `url(${staticFile('fonts/anton.ttf')})`)
	.load()
	.then((f) => {
		document.fonts.add(f);
		continueRender(anton);
	})
	.catch(() => continueRender(anton));

type W = [string, number, number];
const WORDS: W[] = [
	['homem', 0.0, 0.36], ['que', 0.36, 0.42], ['levanta', 0.42, 0.88], ['de', 0.88, 0.92], ['madrugada', 0.92, 1.38],
	['pra', 1.38, 1.52], ['mijar', 1.52, 2.1], ['precisa', 2.1, 2.34], ['saber', 2.34, 2.8], ['que', 2.8, 3.0],
	['numa', 3.0, 3.16], ['ilha', 3.16, 3.48], ['da', 3.48, 3.54], ['indonésia', 3.54, 4.34], ['os', 4.34, 4.44],
	['velhos', 4.44, 4.78], ['de', 4.78, 4.88], ['80', 4.88, 5.3], ['mijam', 5.3, 5.74], ['igual', 5.74, 6.04],
	['garoto', 6.04, 6.82], ['por', 6.82, 7.06], ['causa', 7.06, 7.24], ['de', 7.24, 7.42], ['um', 7.42, 7.46],
	['tempero', 7.46, 8.2],
];

const Word: React.FC = () => {
	const t = useCurrentFrame() / H123_FPS;
	const w = WORDS.find(([, s, e]) => t >= s && t < e);
	if (!w) return null;
	return (
		<div style={{position: 'absolute', top: 612, left: 0, right: 0, textAlign: 'center'}}>
			<span
				style={{
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 50,
					color: '#fff',
					textShadow: '0 2px 6px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.6)',
				}}
			>
				{w[0]}
			</span>
		</div>
	);
};

const Headline: React.FC = () => (
	<div style={{position: 'absolute', top: 146, left: 0, right: 0, textAlign: 'center'}}>
		{['ILHA ONDE NINGUÉM', 'TEM PRÓSTATA INCHADA'].map((l) => (
			<div
				key={l}
				style={{
					fontFamily: HEAD,
					fontSize: 58,
					lineHeight: 1.12,
					color: '#F7F700',
					transform: 'skewX(-8deg)',
					WebkitTextStroke: '2px #000',
					paintOrder: 'stroke fill',
					textShadow: '3px 3px 0 #000, 0 0 10px rgba(0,0,0,0.5)',
				}}
			>
				{l}
			</div>
		))}
	</div>
);

export const H123Hook: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<OffthreadVideo src={staticFile('h108/h123_island.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		<AbsoluteFill>
			<OffthreadVideo src={staticFile('h108/h123_presenter.webm')} transparent muted style={{width: '100%', height: '100%'}} />
		</AbsoluteFill>
		<Headline />
		<Word />
		<Audio src={staticFile('h108/h123_new.mp3')} />
	</AbsoluteFill>
);
