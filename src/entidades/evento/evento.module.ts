import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Evento } from './evento.entity';
import { Sessao } from '../sessao/sessao.entity';
import { Palestra } from '../sessao/palestra/palestra.entity';
import { Minicurso } from '../sessao/minicurso/minicurso.entity';
import { EventoService } from './evento.service';
import { EventoController } from './evento.controller';
import { SessaoModule } from '../sessao/sessao.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([
        Evento,
        Sessao,
        Palestra,
        Minicurso,
        ]),
        SessaoModule,
    ],
    providers: [EventoService],
    controllers: [EventoController],
})
export class EventoModule {}
