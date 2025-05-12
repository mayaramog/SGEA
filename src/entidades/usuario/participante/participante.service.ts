import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UsuarioService } from '../usuario.service';
import { Participante } from './participante.entity';

@Injectable()
export class ParticipanteService extends UsuarioService {
  constructor(
    @InjectRepository(Participante)
    protected readonly repository: Repository<Participante>,
    protected readonly dataSource: DataSource,
  ) {
    super(repository);
  }
}
