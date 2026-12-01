import { createSecretKey } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';

const segredo = createSecretKey(process.env.JWT_SECRET, 'utf-8');

export async function criarToken(uid, email) {
  return new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(uid)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(segredo);
}

// Confere a assinatura e a validade. Se o token foi alterado ou venceu, dá erro.
export async function abrirToken(token) {
  const resultado = await jwtVerify(token, segredo, { algorithms: ['HS256'] });
  return resultado.payload;
}
