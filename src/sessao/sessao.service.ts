import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sessao } from './sessao.entity';
import { Palestra } from './filhos/palestra.entity';
import { Minicurso } from './filhos/minicurso.entity';

@Injectable()
export class SessaoService {
  constructor(
    @InjectRepository(Sessao)
    private readonly sessaoRepo: Repository<Sessao>,
    @InjectRepository(Palestra)
    private readonly palestraRepo: Repository<Palestra>,
    @InjectRepository(Minicurso)
    private readonly minicursoRepo: Repository<Minicurso>,
  ) {}

  async findAll(): Promise<Sessao[]> {
    return this.sessaoRepo.find({ relations: ['evento'] });
  }

  async findOne(id: number): Promise<Sessao> {
    const sessao = await this.sessaoRepo.findOne({ where: { id }, relations: ['evento'] });
    if (!sessao) throw new NotFoundException(`Sessão #${id} não encontrada`);
    return sessao;
  }

  async create(data: any): Promise<Sessao> {
    let entity: Sessao;
    if (data.type === 'palestra') {
      entity = this.palestraRepo.create(data as Palestra);
    } else if (data.type === 'minicurso') {
      entity = this.minicursoRepo.create(data as Palestra);
    } else {
      throw new NotFoundException(`Tipo inválido: ${data.type}`);
    }
    return this.sessaoRepo.save(entity);
  }

  async update(id: number, data: Partial<Sessao>): Promise<Sessao> {
    const sessao = await this.findOne(id);
    Object.assign(sessao, data);
    return this.sessaoRepo.save(sessao);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.sessaoRepo.delete(id);
  }
}