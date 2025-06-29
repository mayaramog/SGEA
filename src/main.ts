import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';

async function bootstrap() {
   const app = await NestFactory.create(AppModule);
   const configService = app.get(ConfigService);

   const config = new DocumentBuilder()
      .setTitle('SGEA API')
      .setDescription('Documentação dos endpoints da SGEA')
      .setVersion('1.0')
      .addBearerAuth(
         {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
         },
         'access-token',
      )
      .build();

   const document = SwaggerModule.createDocument(app, config);
   app.useGlobalFilters(new HttpExceptionFilter());
   app.useGlobalPipes(
      new ValidationPipe({
         transform: true,
         transformOptions: { enableImplicitConversion: true },
         whitelist: true,
         forbidNonWhitelisted: true,
         exceptionFactory: (validationErrors: ValidationError[] = []) =>
         new BadRequestException(validationErrors),
      }),
   );
   SwaggerModule.setup('docs', app, document);

   const port = configService.get<number>('PORT') ?? 3000;
   await app.listen(port);
   console.log(
      `Documentação disponível em: http://localhost:${port}/docs`,
   );
}
bootstrap();

