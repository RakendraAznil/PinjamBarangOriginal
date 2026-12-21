import 'reflect-metadata';
import 'dotenv/config';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

type RequestHandler = (req: IncomingMessage, res: ServerResponse) => unknown;

let cachedHandler: RequestHandler | null = null;
let bootstrapPromise: Promise<RequestHandler> | null = null;

async function getHandler(): Promise<RequestHandler> {
  if (cachedHandler) {
    return cachedHandler;
  }

  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      const app = await NestFactory.create(AppModule);
      configureApp(app);
      await app.init();

      const instance = app.getHttpAdapter().getInstance() as RequestHandler;
      cachedHandler = instance;
      return instance;
    })().catch((err: unknown) => {
      bootstrapPromise = null;
      throw err;
    });
  }

  return bootstrapPromise;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const server = await getHandler();
  await new Promise<void>((resolve, reject) => {
    res.once('finish', resolve);
    res.once('close', resolve);
    res.once('error', reject);
    server(req, res);
  });
}
