import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  // Port dibaca dari environment variable PORT (default 3000 untuk lokal)
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
}
void bootstrap();
