import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from './usuario.entity';
import { Organizador } from './filhos/organizador.entity';
import { Participante } from './filhos/participante.entity';
import { Palestrante } from './filhos/palestrante.entity';
import { UsuarioService } from './usuario.service';
import { UsuarioController } from './usuario.controller';
import { ParticipanteService } from './filhos/participante.service';
import { PalestranteService } from './filhos/palestrante.service';
import { OrganizadorService } from './filhos/organizador.service';
import { ParticipanteController } from './filhos/participante.controller';
import { PalestranteController } from './filhos/palestrante.controller';
import { OrganizadorController } from './filhos/organizador.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Usuario,
      Organizador,
      Participante,
      Palestrante,
    ]),
  ],
  providers: [UsuarioService, ParticipanteService, PalestranteService, OrganizadorService],
  controllers: [UsuarioController, ParticipanteController, PalestranteController, OrganizadorController],
  exports: [UsuarioService],
})
export class UsuarioModule {}