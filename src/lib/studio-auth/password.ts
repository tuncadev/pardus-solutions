import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const algorithm = "scrypt";
const cost = 16_384;
const blockSize = 8;
const parallelization = 1;
const keyLength = 64;
const maxMemory = 32 * 1024 * 1024;

function derivePassword(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      keyLength,
      { N: cost, r: blockSize, p: parallelization, maxmem: maxMemory },
      (error, derivedKey) => {
        if (error) reject(error);
        else resolve(derivedKey);
      },
    );
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const derivedKey = await derivePassword(password, salt);

  return [
    algorithm,
    cost,
    blockSize,
    parallelization,
    salt.toString("base64url"),
    derivedKey.toString("base64url"),
  ].join(":");
}

export async function verifyPassword(password: string, encodedHash: string) {
  const [storedAlgorithm, storedCost, storedBlockSize, storedParallelization, salt, hash] =
    encodedHash.split(":");

  if (
    storedAlgorithm !== algorithm ||
    Number(storedCost) !== cost ||
    Number(storedBlockSize) !== blockSize ||
    Number(storedParallelization) !== parallelization ||
    !salt ||
    !hash
  ) {
    return false;
  }

  try {
    const expected = Buffer.from(hash, "base64url");
    const actual = await derivePassword(password, Buffer.from(salt, "base64url"));

    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export async function consumePasswordVerificationTime(password: string) {
  await derivePassword(password, Buffer.alloc(16, 17));
}
