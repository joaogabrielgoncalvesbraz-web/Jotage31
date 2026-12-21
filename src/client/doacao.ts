import qrcode from 'qrcode-generator';
/**
 * DOAÇÕES POR PIX
 * Use só uma chave ALEATÓRIA (formato 123e4567-e89b-12d3-a456-426614174000).
 * Este arquivo é público: nunca coloque CPF, telefone ou e-mail aqui.
 * Enquanto a chave estiver vazia, o botão de doar não aparece.
 */
const PIX = '133179ae-d356-4b97-b190-374f32dfee45';
export const AUTOR = 'João Gabriel Gonçalves Braz';
const key = () => String((window as any).__pix || PIX).trim().toLowerCase();
export const podeDoar = () => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(key());

const f = (id: string, v: string) => id + String(v.length).padStart(2, '0') + v;
const plain = (s: string, n: number) => s.normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().slice(0, n).trim();
/** Monta o "Pix copia e cola" no padrão do Banco Central (BR Code, com CRC16). Sem valor: quem doa escolhe. */
export function pixCode() {
  const p = f('00', '01') + f('26', f('00', 'br.gov.bcb.pix') + f('01', key())) + f('52', '0000') + f('53', '986') + f('58', 'BR') + f('59', plain('Joao Gabriel G Braz', 25)) + f('60', 'BRASIL') + f('62', f('05', '***')) + '6304';
  let c = 0xffff; for (let i = 0; i < p.length; i++) { c ^= p.charCodeAt(i) << 8; for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; }
  return p + c.toString(16).toUpperCase().padStart(4, '0');
}
export function pixQR() { const q = qrcode(0, 'M'); q.addData(pixCode()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }
