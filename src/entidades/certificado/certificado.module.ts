import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Certificado } from './certificado.entity';
import { CertificadoService } from './certificado.service';
import { CertificadoController } from './certificado.controller';
import { Evento } from '../evento/evento.entity';
import { Inscricao } from '../inscricao/inscricao.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Certificado, Evento, Inscricao]),
  ],
  controllers: [CertificadoController],
  providers: [CertificadoService],
  exports: [CertificadoService],
})
export class CertificadoModule {}