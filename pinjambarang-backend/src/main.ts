import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Keamanan dasar: memasang HTTP Security Headers menggunakan Helmet
  app.use(helmet());

  // Asal CORS dibaca dari environment variable CORS_ORIGIN (boleh lebih dari satu dipisah koma)
  const corsOrigin = process.env.CORS_ORIGIN?.split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin:
      corsOrigin && corsOrigin.length > 0
        ? corsOrigin
        : 'http://localhost:5173',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Mengaktifkan validasi DTO secara global dan membuang properti ilegal (whitelist)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Render menyuntikkan nomor port lewat environment variable PORT
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
}
void bootstrap();
