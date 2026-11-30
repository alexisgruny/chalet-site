import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getRedis } from "@/lib/calendar";

/**
 * Accès propriétaire par « lien magique » : https://…/admin/acces#<ADMIN_ACCESS_KEY>.
 * La clé, placée après le #, n'est jamais envoyée dans l'URL au serveur (ni logs, ni Referer) :
 * la page la transmet par une Server Action qui ouvre une session de 90 jours (cookie httpOnly
 * signé avec la clé). Changer ADMIN_ACCESS_KEY invalide le lien ET toutes les sessions.
 */

const COOKIE = "chalet_admin";
const SESSION_DAYS = 90;
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_S = 15 * 60;
const MIN_KEY_LENGTH = 32;

function accessKey(): string | null {
  const key = process.env.ADMIN_ACCESS_KEY;
  return key && key.length >= MIN_KEY_LENGTH ? key : null;
}

function sign(value: string, key: string): string {
  return createHmac("sha256", key).update(value).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function isValidSession(value: string | undefined): boolean {
  const key = accessKey();
  if (!key || !value) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || !/^\d+$/.test(expires)) return false;
  return Number(expires) > Date.now() && safeEqual(signature, sign(`admin:${expires}`, key));
}

export async function isAdmin(): Promise<boolean> {
  try {
    return isValidSession((await cookies()).get(COOKIE)?.value);
  } catch {
    return false;
  }
}

/** Pour les pages admin : redirige vers la page d'accès si besoin. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/acces");
}

/** Pour les Server Actions et routes : lève une erreur si la session est absente. */
export async function assertAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error("Session expirée : rouvrez votre lien d'accès.");
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
}

/** Vérifie la clé du lien d'accès (avec limite de tentatives) et ouvre la session. */
export async function loginWithKey(candidate: string): Promise<{ error?: string }> {
  const key = accessKey();
  if (!key) return { error: "L'accès administrateur n'est pas configuré (ADMIN_ACCESS_KEY)." };

  const attemptsKey = `admin:access-attempts:${await clientIp()}`;
  const redis = getRedis();
  const attempts = await redis.incr(attemptsKey);
  if (attempts === 1) await redis.expire(attemptsKey, ATTEMPT_WINDOW_S);
  if (attempts > MAX_ATTEMPTS) return { error: "Trop de tentatives. Réessayez dans 15 minutes." };

  if (!safeEqual(candidate, key)) return { error: "Ce lien d'accès n'est pas (ou plus) valide." };

  await redis.del(attemptsKey);
  const expires = Date.now() + SESSION_DAYS * 86_400_000;
  (await cookies()).set(COOKIE, `${expires}.${sign(`admin:${expires}`, key)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
  return {};
}

export async function logout(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
