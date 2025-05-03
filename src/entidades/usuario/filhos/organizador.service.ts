import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Organizador } from './organizador.entity';
import { UsuarioService } from '../usuario.service';

@Injectable()
export class OrganizadorService extends UsuarioService {
  constructor(
    @InjectRepository(Organizador)
    protected readonly repository: Repository<Organizador>,
    protected readonly dataSource: DataSource,
  ) {
    super(repository);
  }
}
