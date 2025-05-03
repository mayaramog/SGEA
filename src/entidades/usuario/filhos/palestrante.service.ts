import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UsuarioService } from '../usuario.service';
import { Palestrante } from './palestrante.entity';

@Injectable()
export class PalestranteService extends UsuarioService {
  constructor(
    @InjectRepository(Palestrante)
    protected readonly repository: Repository<Palestrante>,
    protected readonly dataSource: DataSource,
  ) {
    super(repository);
  }
}
