import { argon2id, hash, verify } from "argon2";
export function encode(password: string) {
  return hash(password, {
    type: argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}
export { verify };
