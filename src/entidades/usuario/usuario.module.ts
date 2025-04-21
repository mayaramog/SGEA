import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from './usuario.entity';
import { Organizador } from './filhos/organizador.entity';
import { Participante } from './filhos/participante.entity';
import { Palestrante } from './filhos/palestrante.entity';
import { UsuarioService } from './usuario.service';
import { UsuarioController } from './usuario.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Usuario,
      Organizador,
      Participante,
      Palestrante,
    ]),
  ],
  providers: [UsuarioService],
  controllers: [UsuarioController],
  exports: [UsuarioService],
})
export class UsuarioModule {}