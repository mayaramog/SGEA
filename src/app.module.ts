import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioModule } from './usuario/usuario.module';
import { EventoModule } from './evento/evento.module';
import { SessaoModule } from './sessao/sessao.module';
import { InscricaoModule } from './inscricao/inscricao.module';
import { CertificadoModule } from './certificado/certificado.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: '1234',
      database: 'sgea',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
    }),
    UsuarioModule,
    EventoModule,
    SessaoModule,
    InscricaoModule,
    CertificadoModule,
  ],
})
export class AppModule {}