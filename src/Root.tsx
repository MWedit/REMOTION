import {H123Hook, H123_FPS, H123_HOOK_FRAMES} from './h108/H123';
import {H108Hook, H109Hook, HF_FPS, H108_HOOK_FRAMES, H109_HOOK_FRAMES} from './h108/HookFix';
import {H108Hook16, H109Hook16} from './h108/Hook16';
import {LowerThird} from './h108/LowerThird';
import {Composition} from 'remotion';
import {E4H210, E4H211, E4H212, E4_FPS, e4Duration} from './e4/E4';
import {E11H198, E11H199, E11H200, E11_FPS, e11Duration} from './e11/E11';
import {MitosH147, MitosH148, MitosH149, MT_FPS, H147_LEN, H148_LEN, H149_LEN, mitosDuration} from './mitos/Mitos';
import {DonaSapatoH156, DonaSapatoH157, DonaSapatoH158, DS_FPS, H156_LEN, H157_LEN, H158_LEN, dsDuration} from './h156/DonaSapato';
import {LourdesH153, LourdesH154, LourdesH155, LD_FPS, H153_LEN, H154_LEN, H155_LEN, lourdesDuration} from './lourdes/Lourdes';
import {H301B189_5, H301_FPS, h301Duration} from './h301/H301';
import {HelloWorld} from './HelloWorld';
import {PersonasReel} from './personas/PersonasReel';
import {PersonasGlobe} from './personas/PersonasGlobe';
import {VslEdit} from './vsl/VslEdit';
import {VslConnected} from './vsl/VslConnected';
import {VslLux} from './lux/VslLux';
import {VslLux2} from './lux/VslLux2';
import {FOIA_DURATION, FoiaStory} from './foia/FoiaStory';
import './foia/theme';
import {
	UNCLAIMED_DURATION,
	UNCLAIMED_SHORT_DURATION,
	UnclaimedShort,
	UnclaimedStory,
} from './foia/Unclaimed';
import {NO_COMMIT_DURATION, NoCommitShort} from './foia/NoCommit';
import {B467_BODY_DURATION, BodyB467} from './b467/BodyB467';
import {HookB467, hookFrames} from './b467/HookB467';
import {T1_DURATION, TrechoT1} from './troca/TrechoT1';
import {T2_DURATION, TrechoT2} from './troca/TrechoT2';
import {T3_DURATION, TrechoT3} from './troca/TrechoT3';
import {T4_DURATION, TrechoT4} from './troca/TrechoT4';
import {T5_DURATION, TrechoT5} from './troca/TrechoT5';
import {L1209_DURATION, Legenda1209} from './troca/Legenda1209';
import {H1205_DURATION, H193_DURATION, HV_FPS, HookH1205, HookH193, H193V2_DURATION, HookH193v2, H193V3_DURATION, HookH193v3} from './vilao/HookVilao';
import {H36, H36_FPS, h36Duration} from './h36/H36';
import {B8V1Com, B8V1Sem, B8_FPS, b8Duration} from './b8v/B8V1';
import {B8V3, b8v3Duration} from './b8v/B8V3';
import {B8V4, b8v4Duration} from './b8v/B8V4';
import {B8V5, b8v5Duration} from './b8v/B8V5';
import {AD11H206, AD11H207, AD11H208, AD11_FPS, ad11Duration} from './ad11/AD11';
import {FI_FPS, Filho, filhoDuration} from './filho/Filho';
import {Dobra, dobraDuration} from './dobra/Dobra';
import {Missa, missaDuration} from './missa/Missa';
import {Joelheira, joelheiraDuration} from './joelheira/Joelheira';
import {ER_FPS, Erros, errosDuration} from './erros/Erros';
import {AG_FPS, Agulha, agulhaDuration} from './agulha/Agulha';
import {PacoteH137, PacoteH138, PacoteH139, pacoteDuration} from './pacote/Pacote';
import {AD_FPS} from './pacote/SplitAd';
import {TercaH143, TercaH144, TercaH145, tercaDuration} from './terca/Terca';
import {VAR_FPS, VarandaH230, VarandaH231, VarandaH232, varandaDuration} from './varanda/Varanda';
import {MCLD01_FRAMES, MCLD_FPS, Mcld01} from './mcld/Mcld01';
import {MCLD02_FRAMES, Mcld02} from './mcld/Mcld02';
import {MCLD03_FRAMES, Mcld03} from './mcld/Mcld03';
import {ENT as OFERTA_ENT, FIM as OFERTA_FIM, OfertaVSL} from './oferta/Oferta';
import {BengalaH269, BengalaH270, BengalaH271, bengalaDuration} from './bengala/Bengala';
import {UnboxH314, UnboxH315, UnboxH316, unboxDuration} from './unbox/Unbox';
import {FEIRA_FPS, FeiraH317, FeiraH318, FeiraH319, feiraDuration} from './feira/Feira';
import {OFI_FPS, OficinaH185, OficinaH186, OficinaH187, oficinaDuration} from './oficina/Oficina';
import {GelH140, GelH141, GelH142, gelDuration} from './gel/Gel';
import {CeraH146, CeraH147, CeraH148, CERA_FPS, ceraDuration} from './cera/Cera';

export const Root: React.FC = () => {
	return (
		<>
			<Composition
				id="B467H1395Legenda"
				component={HookB467}
				durationInFrames={hookFrames('H1395')}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{id: 'H1395' as const, legenda: true}}
			/>
			<Composition
				id="B467H1395SemLegenda"
				component={HookB467}
				durationInFrames={hookFrames('H1395')}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{id: 'H1395' as const, legenda: false}}
			/>
			<Composition
				id="B467H1396Legenda"
				component={HookB467}
				durationInFrames={hookFrames('H1396')}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{id: 'H1396' as const, legenda: true}}
			/>
			<Composition
				id="B467H1396SemLegenda"
				component={HookB467}
				durationInFrames={hookFrames('H1396')}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{id: 'H1396' as const, legenda: false}}
			/>
			<Composition
				id="B467H1397Legenda"
				component={HookB467}
				durationInFrames={hookFrames('H1397')}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{id: 'H1397' as const, legenda: true}}
			/>
			<Composition
				id="B467H1397SemLegenda"
				component={HookB467}
				durationInFrames={hookFrames('H1397')}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{id: 'H1397' as const, legenda: false}}
			/>
			<Composition
				id="B467BodyLegenda"
				component={BodyB467}
				durationInFrames={B467_BODY_DURATION}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{legenda: true}}
			/>
			<Composition
				id="B467BodySemLegenda"
				component={BodyB467}
				durationInFrames={B467_BODY_DURATION}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{legenda: false}}
			/>
			<Composition
				id="NoCommitShort"
				component={NoCommitShort}
				durationInFrames={NO_COMMIT_DURATION}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{}}
			/>
			<Composition
				id="UnclaimedShort"
				component={UnclaimedShort}
				durationInFrames={UNCLAIMED_SHORT_DURATION}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{}}
			/>
			<Composition
				id="UnclaimedStory"
				component={UnclaimedStory}
				durationInFrames={UNCLAIMED_DURATION}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{}}
			/>
			<Composition
				id="FoiaStory"
				component={FoiaStory}
				durationInFrames={FOIA_DURATION}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{}}
			/>
			<Composition
				id="VslLux2"
				component={VslLux2}
				durationInFrames={634}
				width={1080}
				height={1920}
				fps={25}
				defaultProps={{}}
			/>
			<Composition
				id="VslLux"
				component={VslLux}
				durationInFrames={1034}
				width={1080}
				height={1920}
				fps={25}
				defaultProps={{}}
			/>
			<Composition
				id="VslConnected"
				component={VslConnected}
				durationInFrames={901}
				width={1080}
				height={1920}
				fps={25}
				defaultProps={{}}
			/>
			<Composition
				id="VslEdit"
				component={VslEdit}
				durationInFrames={837}
				width={1080}
				height={1920}
				fps={25}
				defaultProps={{}}
			/>
			<Composition
				id="PersonasGlobe"
				component={PersonasGlobe}
				durationInFrames={180}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{
					title: '+10 mil',
					subtitle: 'personas',
				}}
			/>
			<Composition
				id="PersonasReel"
				component={PersonasReel}
				durationInFrames={84}
				width={1080}
				height={1920}
				fps={30}
				defaultProps={{
					title: '+10 mil',
					subtitle: 'Brasileiros',
				}}
			/>
			<Composition
				id="HelloWorld"
				component={HelloWorld}
				durationInFrames={300}
				width={1920}
				height={1080}
				fps={30}
				defaultProps={{
					title: 'Remotion',
					subtitle: 'Videos, built in React',
				}}
			/>
			{[true, false].map((leg) => (
				<Composition
					key={`t1${leg}`}
					id={`TrocaT1${leg ? 'Legenda' : 'SemLegenda'}`}
					component={TrechoT1}
					durationInFrames={T1_DURATION}
					fps={30}
					width={1080}
					height={1920}
					defaultProps={{legenda: leg}}
				/>
			))}
			{[true, false].map((leg) => (
				<Composition
					key={`t2${leg}`}
					id={`TrocaT2${leg ? 'Legenda' : 'SemLegenda'}`}
					component={TrechoT2}
					durationInFrames={T2_DURATION}
					fps={30}
					width={1080}
					height={1920}
					defaultProps={{legenda: leg}}
				/>
			))}
			<Composition
				id="TrocaT3Legenda"
				component={TrechoT3}
				durationInFrames={T3_DURATION}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{legenda: true}}
			/>
			<Composition
				id="TrocaT4Legenda"
				component={TrechoT4}
				durationInFrames={T4_DURATION}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{legenda: true}}
			/>
			<Composition
				id="TrocaT5Legenda"
				component={TrechoT5}
				durationInFrames={T5_DURATION}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{legenda: true}}
			/>
			<Composition
				id="Legenda1209"
				component={Legenda1209}
				durationInFrames={L1209_DURATION}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition id="HookH1205" component={HookH1205} durationInFrames={H1205_DURATION} fps={HV_FPS} width={720} height={1280} />
			<Composition id="HookH193" component={HookH193} durationInFrames={H193_DURATION} fps={HV_FPS} width={720} height={1280} />
			<Composition id="HookH193v2" component={HookH193v2} durationInFrames={H193V2_DURATION} fps={HV_FPS} width={1080} height={1920} />
			<Composition id="HookH193v3" component={HookH193v3} durationInFrames={H193V3_DURATION} fps={HV_FPS} width={1080} height={1920} />
			<Composition id="MitosH147" component={MitosH147} durationInFrames={mitosDuration(H147_LEN)} fps={MT_FPS} width={1080} height={1920} />
			<Composition id="MitosH148" component={MitosH148} durationInFrames={mitosDuration(H148_LEN)} fps={MT_FPS} width={1080} height={1920} />
			<Composition id="MitosH149" component={MitosH149} durationInFrames={mitosDuration(H149_LEN)} fps={MT_FPS} width={1080} height={1920} />
			<Composition id="LourdesH153" component={LourdesH153} durationInFrames={lourdesDuration(H153_LEN)} fps={LD_FPS} width={1080} height={1920} />
			<Composition id="LourdesH154" component={LourdesH154} durationInFrames={lourdesDuration(H154_LEN)} fps={LD_FPS} width={1080} height={1920} />
			<Composition id="LourdesH155" component={LourdesH155} durationInFrames={lourdesDuration(H155_LEN)} fps={LD_FPS} width={1080} height={1920} />
			<Composition id="E4-H210-COM-LEGENDA" component={E4H210} durationInFrames={e4Duration('h210')} fps={E4_FPS} width={1080} height={1920} />
			<Composition id="E4-H211-COM-LEGENDA" component={E4H211} durationInFrames={e4Duration('h211')} fps={E4_FPS} width={1080} height={1920} />
			<Composition id="E4-H212-COM-LEGENDA" component={E4H212} durationInFrames={e4Duration('h212')} fps={E4_FPS} width={1080} height={1920} />
			<Composition id="E11-H198-COM-LEGENDA" component={E11H198} durationInFrames={e11Duration('h198')} fps={E11_FPS} width={1080} height={1920} />
			<Composition id="E11-H199-COM-LEGENDA" component={E11H199} durationInFrames={e11Duration('h199')} fps={E11_FPS} width={1080} height={1920} />
			<Composition id="E11-H200-COM-LEGENDA" component={E11H200} durationInFrames={e11Duration('h200')} fps={E11_FPS} width={1080} height={1920} />
			<Composition id="H156-DonaSapato-COM-LEGENDA" component={DonaSapatoH156} durationInFrames={dsDuration(H156_LEN)} fps={DS_FPS} width={1080} height={1920} defaultProps={{captions: true}} />
			<Composition id="H156-DonaSapato-SEM-LEGENDA" component={DonaSapatoH156} durationInFrames={dsDuration(H156_LEN)} fps={DS_FPS} width={1080} height={1920} defaultProps={{captions: false}} />
			<Composition id="H157-DonaSapato-COM-LEGENDA" component={DonaSapatoH157} durationInFrames={dsDuration(H157_LEN)} fps={DS_FPS} width={1080} height={1920} defaultProps={{captions: true}} />
			<Composition id="H157-DonaSapato-SEM-LEGENDA" component={DonaSapatoH157} durationInFrames={dsDuration(H157_LEN)} fps={DS_FPS} width={1080} height={1920} defaultProps={{captions: false}} />
			<Composition id="H158-DonaSapato-COM-LEGENDA" component={DonaSapatoH158} durationInFrames={dsDuration(H158_LEN)} fps={DS_FPS} width={1080} height={1920} defaultProps={{captions: true}} />
			<Composition id="H158-DonaSapato-SEM-LEGENDA" component={DonaSapatoH158} durationInFrames={dsDuration(H158_LEN)} fps={DS_FPS} width={1080} height={1920} defaultProps={{captions: false}} />
			<Composition id="H108-HookFix" component={H108Hook} durationInFrames={H108_HOOK_FRAMES} fps={HF_FPS} width={1080} height={1920} />
			<Composition id="H109-HookFix" component={H109Hook} durationInFrames={H109_HOOK_FRAMES} fps={HF_FPS} width={1080} height={1920} />
			<Composition id="H108-Hook16x9" component={H108Hook16} durationInFrames={H108_HOOK_FRAMES} fps={HF_FPS} width={1920} height={1080} />
			<Composition id="H109-Hook16x9" component={H109Hook16} durationInFrames={H109_HOOK_FRAMES} fps={HF_FPS} width={1920} height={1080} />
			<Composition id="LowerThird-Jornal" component={LowerThird} durationInFrames={180} fps={30} width={1920} height={1080} defaultProps={{name: "DR. ALBERTO DE NOBREGA", role: "UROLOGISTA · HOSPITAL DAS CLÍNICAS"}} />
			<Composition id="H123-Hook" component={H123Hook} durationInFrames={H123_HOOK_FRAMES} fps={H123_FPS} width={720} height={1280} />
			<Composition id="H301B189-5" component={H301B189_5} durationInFrames={h301Duration} fps={H301_FPS} width={1080} height={1920} />
			<Composition id="H36-TORNEIRA" component={H36} durationInFrames={h36Duration} fps={H36_FPS} width={1080} height={1920} />
			<Composition id="H108B8-V1-COM-LEGENDA" component={B8V1Com} durationInFrames={b8Duration} fps={B8_FPS} width={1080} height={1920} />
			<Composition id="H108B8-V1-SEM-LEGENDA" component={B8V1Sem} durationInFrames={b8Duration} fps={B8_FPS} width={1080} height={1920} />
			<Composition id="H108B8-V3-COM-LEGENDA" component={B8V3} durationInFrames={b8v3Duration} fps={B8_FPS} width={1080} height={1920} />
			<Composition id="H108B8-V4-COM-LEGENDA" component={B8V4} durationInFrames={b8v4Duration} fps={B8_FPS} width={1080} height={1920} />
			<Composition id="H108B8-V5-COM-LEGENDA" component={B8V5} durationInFrames={b8v5Duration} fps={B8_FPS} width={1080} height={1920} />
			<Composition id="PACOTE-H137" component={PacoteH137} durationInFrames={pacoteDuration('H137')} fps={AD_FPS} width={1080} height={1920} />
			<Composition id="PACOTE-H138" component={PacoteH138} durationInFrames={pacoteDuration('H138')} fps={AD_FPS} width={1080} height={1920} />
			<Composition id="PACOTE-H139" component={PacoteH139} durationInFrames={pacoteDuration('H139')} fps={AD_FPS} width={1080} height={1920} />
			<Composition id="GEL-H140" component={GelH140} durationInFrames={gelDuration('H140')} fps={AD_FPS} width={1080} height={1920} />
			<Composition id="GEL-H141" component={GelH141} durationInFrames={gelDuration('H141')} fps={AD_FPS} width={1080} height={1920} />
			<Composition id="GEL-H142" component={GelH142} durationInFrames={gelDuration('H142')} fps={AD_FPS} width={1080} height={1920} />
			<Composition id="TERCA-H143" component={TercaH143} durationInFrames={tercaDuration('H143')} fps={AD_FPS} width={1080} height={1920} />
			<Composition id="TERCA-H144" component={TercaH144} durationInFrames={tercaDuration('H144')} fps={AD_FPS} width={1080} height={1920} />
			<Composition id="TERCA-H145" component={TercaH145} durationInFrames={tercaDuration('H145')} fps={AD_FPS} width={1080} height={1920} />
			<Composition id="OFICINA-H185" component={OficinaH185} durationInFrames={oficinaDuration('H185')} fps={OFI_FPS} width={1080} height={1920} />
			<Composition id="OFICINA-H186" component={OficinaH186} durationInFrames={oficinaDuration('H186')} fps={OFI_FPS} width={1080} height={1920} />
			<Composition id="OFICINA-H187" component={OficinaH187} durationInFrames={oficinaDuration('H187')} fps={OFI_FPS} width={1080} height={1920} />
			<Composition id="VARANDA-H230" component={VarandaH230} durationInFrames={varandaDuration('H230')} fps={VAR_FPS} width={1080} height={1920} />
			<Composition id="VARANDA-H231" component={VarandaH231} durationInFrames={varandaDuration('H231')} fps={VAR_FPS} width={1080} height={1920} />
			<Composition id="VARANDA-H232" component={VarandaH232} durationInFrames={varandaDuration('H232')} fps={VAR_FPS} width={1080} height={1920} />
			<Composition id="FEIRA-H317" component={FeiraH317} durationInFrames={feiraDuration('H317')} fps={FEIRA_FPS} width={1080} height={1920} />
			<Composition id="FEIRA-H318" component={FeiraH318} durationInFrames={feiraDuration('H318')} fps={FEIRA_FPS} width={1080} height={1920} />
			<Composition id="FEIRA-H319" component={FeiraH319} durationInFrames={feiraDuration('H319')} fps={FEIRA_FPS} width={1080} height={1920} />
			<Composition id="OFERTA-CARTILAX" component={OfertaVSL} durationInFrames={OFERTA_ENT + OFERTA_FIM} fps={30} width={1080} height={1440} defaultProps={{som: true}} />
			<Composition id="BENGALA-H269" component={BengalaH269} durationInFrames={bengalaDuration('H269')} fps={30} width={1080} height={1920} />
			<Composition id="BENGALA-H270" component={BengalaH270} durationInFrames={bengalaDuration('H270')} fps={30} width={1080} height={1920} />
			<Composition id="BENGALA-H271" component={BengalaH271} durationInFrames={bengalaDuration('H271')} fps={30} width={1080} height={1920} />
			<Composition id="UNBOX-H314" component={UnboxH314} durationInFrames={unboxDuration('H314')} fps={30} width={1080} height={1920} />
			<Composition id="UNBOX-H315" component={UnboxH315} durationInFrames={unboxDuration('H315')} fps={30} width={1080} height={1920} />
			<Composition id="UNBOX-H316" component={UnboxH316} durationInFrames={unboxDuration('H316')} fps={30} width={1080} height={1920} />
			<Composition id="MCLD-01" component={Mcld01} durationInFrames={MCLD01_FRAMES} fps={MCLD_FPS} width={1080} height={1440} />
			<Composition id="MCLD-02" component={Mcld02} durationInFrames={MCLD02_FRAMES} fps={MCLD_FPS} width={1080} height={1440} />
			<Composition id="MCLD-03" component={Mcld03} durationInFrames={MCLD03_FRAMES} fps={MCLD_FPS} width={1080} height={1440} />
			<Composition id="CERA-H146" component={CeraH146} durationInFrames={ceraDuration('H146')} fps={CERA_FPS} width={1080} height={1920} />
			<Composition id="CERA-H147" component={CeraH147} durationInFrames={ceraDuration('H147')} fps={CERA_FPS} width={1080} height={1920} />
			<Composition id="AD11-H206" component={AD11H206} durationInFrames={ad11Duration('H206')} fps={AD11_FPS} width={1080} height={1920} />
			<Composition id="AD11-H207" component={AD11H207} durationInFrames={ad11Duration('H207')} fps={AD11_FPS} width={1080} height={1920} />
			<Composition id="AD11-H208" component={AD11H208} durationInFrames={ad11Duration('H208')} fps={AD11_FPS} width={1080} height={1920} />
			{(['H1', 'H2', 'H3'] as const).map((h) => (
				<Composition key={h} id={`ERROS-${h}`} component={Erros} defaultProps={{hook: h}} durationInFrames={errosDuration(h)} fps={ER_FPS} width={1080} height={1920} />
			))}
			{(['H1', 'H2', 'H3'] as const).map((h) => (
				<Composition key={h} id={`FILHO-${h}`} component={Filho} defaultProps={{hook: h}} durationInFrames={filhoDuration(h)} fps={FI_FPS} width={1080} height={1920} />
			))}
			{(['H1', 'H2', 'H3'] as const).map((h) => (
				<Composition key={h} id={`MISSA-${h}`} component={Missa} defaultProps={{hook: h}} durationInFrames={missaDuration(h)} fps={FI_FPS} width={1080} height={1920} />
			))}
			{(['H1', 'H2', 'H3'] as const).map((h) => (
				<Composition key={h} id={`JOELHEIRA-${h}`} component={Joelheira} defaultProps={{hook: h}} durationInFrames={joelheiraDuration(h)} fps={FI_FPS} width={1080} height={1920} />
			))}
			{(['H1', 'H2', 'H3'] as const).flatMap((h) =>
				(['poltrona', 'equipe'] as const).map((ad) => (
					<Composition key={h + ad} id={`3D-${ad.toUpperCase()}-${h}`} component={Dobra} defaultProps={{ad, hook: h}} durationInFrames={dobraDuration(ad, h)} fps={FI_FPS} width={1080} height={1920} />
				)),
			)}
			{(['H1', 'H2', 'H3'] as const).flatMap((h) =>
				(['C1', 'C2', 'C3'] as const).map((c) => (
					<Composition key={h + c} id={`AGULHA-${h}-${c}`} component={Agulha} defaultProps={{hook: h, cta: c}} durationInFrames={agulhaDuration(h, c)} fps={AG_FPS} width={1080} height={1920} />
				)),
			)}
			<Composition id="CERA-H148" component={CeraH148} durationInFrames={ceraDuration('H148')} fps={CERA_FPS} width={1080} height={1920} />
		</>
	);
};
