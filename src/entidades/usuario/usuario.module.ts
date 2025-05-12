import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from './usuario.entity';
import { Organizador } from './organizador/organizador.entity';
import { Participante } from './participante/participante.entity';
import { Palestrante } from './palestrante/palestrante.entity';
import { UsuarioService } from './usuario.service';
import { UsuarioController } from './usuario.controller';
import { ParticipanteService } from './participante/participante.service';
import { PalestranteService } from './palestrante/palestrante.service';
import { OrganizadorService } from './organizador/organizador.service';
import { ParticipanteController } from './participante/participante.controller';
import { PalestranteController } from './palestrante/palestrante.controller';
import { OrganizadorController } from './organizador/organizador.controller';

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