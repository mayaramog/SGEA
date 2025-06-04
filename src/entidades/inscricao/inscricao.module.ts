import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscricao } from './inscricao.entity';
import { Usuario } from '../usuario/usuario.entity';
import { Evento } from '../evento/evento.entity';
import { InscricaoService } from './inscricao.service';
import { InscricaoController } from './inscricao.controller';
import { Sessao } from '../sessao/sessao.entity'

@Module({
    imports: [
        TypeOrmModule.forFeature([Inscricao, Usuario, Evento, Sessao]),
    ],
    providers: [InscricaoService],
    controllers: [InscricaoController],
    exports: [InscricaoService],
})
export class InscricaoModule {}
