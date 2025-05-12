import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessaoService } from './sessao.service';
import { SessaoController } from './sessao.controller';
import { Sessao } from './sessao.entity';
import { Evento } from '../evento/evento.entity';
import { Palestra } from './palestra/palestra.entity';
import { Minicurso } from './minicurso/minicurso.entity';
import { PalestraController } from './palestra/palestra.controller';
import { MinicursoController } from './minicurso/minicurso.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sessao, Palestra, Minicurso, Evento]),
  ],
  controllers: [SessaoController, PalestraController, MinicursoController],
  providers: [SessaoService],
  exports: [SessaoService],
})
export class SessaoModule {}
