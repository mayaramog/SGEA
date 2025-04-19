import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Evento } from './evento.entity';
import { Sessao } from '../sessao/sessao.entity';
import { Palestra } from '../sessao/filhos/palestra.entity';
import { Minicurso } from '../sessao/filhos/minicurso.entity';
import { EventoService } from './evento.service';
import { EventoController } from './evento.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([
        Evento,
        Sessao,
        Palestra,
        Minicurso,
        ]),
    ],
    providers: [EventoService],
    controllers: [EventoController],
})
export class EventoModule {}
