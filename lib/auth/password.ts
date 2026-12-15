import bcrypt from "bcryptjs";

// bcryptjs is pure JavaScript (no native build step), so it runs anywhere,
// including serverless/Vercel environments.
export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
