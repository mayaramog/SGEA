import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
   const app = await NestFactory.create(AppModule);

   const configService = app.get(ConfigService);

   const config = new DocumentBuilder()
      .setTitle('SGEA API')
      .setDescription('Documentação dos endpoints da SGEA')
      .setVersion('1.0')
      .build();
   const document = SwaggerModule.createDocument(app, config);
   SwaggerModule.setup('docs', app, document);
   const port = configService.get<number>('PORT') ?? 3000;
   await app.listen(port);
   console.log(
      `Documentação disponível em: http://localhost:${configService.get<number>('PORT') ?? 3000}/docs`,
   );
}
bootstrap();

