import {WORDS} from './words';

// short phrases of the H108B8 copy, timed on the base audio (start in seconds)
export const PHRASES: [number, string][] = [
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
	[27.58, 'e quando chegou a segunda semana…'],
	[29.58, 'o meu jato saiu com mais pressão'],
	[31.46, 'do que eu sentia há anos.'],
	[33.0, 'Sem dor, sem ardência'],
	[34.74, 'e sem pinga-pinga,'],
	[36.02, 'e nessa mesma semana'],
	[37.2, 'eu dormi direto'],
	[38.4, 'pela primeira vez em meses.'],
	[40.44, 'Quem anda com jato fraco,'],
	[41.72, 'ou com a vontade na cama lá embaixo,'],
	[43.64, 'pode dar uma chance a isso hoje'],
	[45.26, 'e tirar a própria conclusão.'],
	[46.8, 'Toca no botão agora pra ver o vídeo.'],
	[48.76, 'Ele pode te mostrar o que'],
	[50.02, 'remédio, suplemento e dieta nunca mostraram,'],
	[52.92, 'e dentro do vídeo você vai descobrir'],
	[54.68, 'o que o desodorante,'],
	[56.08, 'a comida industrializada'],
	[57.34, 'e até a água mineral'],
	[58.74, 'deixam na próstata.'],
	[60.18, 'Por que as farpas de plástico'],
	[61.54, 'ficaram escondidas por anos,'],
	[63.14, 'e quem finalmente deu nome a elas.'],
	[65.58, 'A pergunta sobre o problema de próstata'],
	[67.56, 'que sempre volta'],
	[68.64, 'e que ninguém do ramo ganha pra responder.'],
	[71.26, 'E por que o remédio só relaxa o músculo'],
	[73.5, 'e a próstata continua crescendo.'],
	[75.48, 'Pode ser a sua chance'],
	[76.72, 'de dormir a noite inteira'],
	[78.28, 'e voltar a se sentir você mesmo.'],
];

const norm = (s: string) =>
	s
		.toUpperCase()
		.replace(/[.,!?…:;"“”]/g, '')
		.trim();

// keyword words (normalized) as flagged in WORDS
const KEYSET = new Set(WORDS.filter((w) => w[3]).map((w) => norm(w[0])));

export const isKey = (token: string) => {
	const n = norm(token);
	return n.length > 0 && KEYSET.has(n);
};

export const phraseEnd = (k: number, last: number) => (k + 1 < PHRASES.length ? PHRASES[k + 1][0] : last);
