import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessaoService } from './sessao.service';
import { SessaoController } from './sessao.controller';
import { Sessao } from './sessao.entity';
import { Palestra } from './filhos/palestra.entity';
import { Minicurso } from './filhos/minicurso.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Sessao, Palestra, Minicurso])
    ],
    controllers: [SessaoController],
    providers: [SessaoService],
})
export class SessaoModule {}
