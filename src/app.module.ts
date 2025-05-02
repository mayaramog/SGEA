import { Module } from '@nestjs/common';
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
      envFilePath: '.env'
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      migrations: [__dirname + '/../db/migrations/*{.ts,.js}'],
      migrationsRun: true
    }),
    UsuarioModule,
    EventoModule,
    SessaoModule,
    InscricaoModule,
    CertificadoModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}