import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioModule } from './usuario/usuario.module';
import { EventoModule } from './evento/evento.module';
import { SessaoModule } from './sessao/sessao.module';
import { InscricaoModule } from './inscricao/inscricao.module';
import { CertificadoModule } from './certificado/certificado.module';
import {ConfigModule} from '@nestjs/config'
import { dataSourceOptions } from 'db/data-source';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env'],
    }),
    TypeOrmModule.forRoot(dataSourceOptions),
    UsuarioModule,
    EventoModule,
    SessaoModule,
    InscricaoModule,
    CertificadoModule,
  ],
})
export class AppModule {}