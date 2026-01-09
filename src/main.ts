import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    //origin: 'http://localhost:5173', // Frontend URL
    origin: true,
    credentials: true, // Allow cookies/credentials
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const port = process.env.PORT || 3000;
  //await app.listen(3000, '0.0.0.0');
  //console.log('NestJS listening on port 3000');
await app.listen(port, '0.0.0.0');
  console.log(`NestJS listening on port ${port}`);
  console.log(new Date().toISOString());
  console.log('Server local time:', new Date().toString());
}
bootstrap();
