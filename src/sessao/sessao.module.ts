import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessaoService } from './sessao.service';
import { SessaoController } from './sessao.controller';
import { Sessao } from './sessao.entity';
import { Palestra } from './filhos/palestra.entity';
import { Minicurso } from './filhos/minicurso.entity';
import { Evento } from '../evento/evento.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Sessao, Palestra, Minicurso, Evento])
    ],
    controllers: [SessaoController],
    providers: [SessaoService],
    exports: [SessaoService],
})
export class SessaoModule {}
