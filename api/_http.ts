/* The small part of Vercel's Node request and response that these functions use.
   Kept here so the functions need no extra type package. */
import type { IncomingMessage, ServerResponse } from 'node:http';

export type Req = IncomingMessage & { url: string; method: string };
export type Res = ServerResponse & { status(code: number): Res; json(body: unknown): void };
