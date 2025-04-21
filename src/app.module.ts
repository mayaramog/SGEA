import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppConfig, DatabaseConfig } from './config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioModule } from './entidades/usuario/usuario.module';
import { EventoModule } from './entidades/evento/evento.module';
import { SessaoModule } from './entidades/sessao/sessao.module';
import { InscricaoModule } from './entidades/inscricao/inscricao.module';
import { CertificadoModule } from './entidades/certificado/certificado.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [AppConfig, DatabaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        ...configService.get('database'),
      }),
      inject: [ConfigService],
    }),
    UsuarioModule,
    EventoModule,
    SessaoModule,
    InscricaoModule,
    CertificadoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}