import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // CORS: allow the Vite frontend (and other local origins) to call this API
  // from the browser. Without this, cross-origin fetch/XHR requests are blocked.
  app.enableCors({
    origin: true, // reflect request origin — fine for local exam / development
    credentials: true,
  });

  // Strip unknown fields, reject extras, and auto-transform query/body types
  // so class-validator DTOs receive the right shapes.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Listen on PORT from .env (default 3000). Must match frontend VITE_API_URL.
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
