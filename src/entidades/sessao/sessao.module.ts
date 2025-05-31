import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessaoService } from './sessao.service';
import { SessaoController } from './sessao.controller';
import { Sessao } from './sessao.entity';
import { Evento } from '../evento/evento.entity';
import { Usuario } from '../usuario/usuario.entity';
import { Palestra } from './palestra/palestra.entity';
import { Minicurso } from './minicurso/minicurso.entity';
import { PalestraController } from './palestra/palestra.controller';
import { MinicursoController } from './minicurso/minicurso.controller';
import { InscricaoModule } from '../inscricao/inscricao.module'; // novo

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Sessao,
      Palestra,
      Minicurso,
      Evento,
      Usuario,
    ]),
    InscricaoModule, // novo
  ],
  controllers: [SessaoController, PalestraController, MinicursoController],
  providers: [SessaoService],
  exports: [SessaoService],
})
export class SessaoModule {}
