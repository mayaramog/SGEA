import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sessao } from './sessao.entity';
import { Palestra } from './palestra/palestra.entity';
import { Minicurso } from './minicurso/minicurso.entity';
import { Evento } from '../evento/evento.entity';
import { Usuario } from '../usuario/usuario.entity';

@Injectable()
export class SessaoService {
  constructor(
    @InjectRepository(Sessao)
    private readonly sessaoRepo: Repository<Sessao>,
    @InjectRepository(Palestra)
    private readonly palestraRepo: Repository<Palestra>,
    @InjectRepository(Minicurso)
    private readonly minicursoRepo: Repository<Minicurso>,
    @InjectRepository(Evento)
    private readonly eventoRepo: Repository<Evento>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
  ) {}

  async findAll(): Promise<Sessao[]> {
    return this.sessaoRepo.find({ relations: ['evento'] });
  }

  async findOne(id: number): Promise<Sessao> {
    const sessao = await this.sessaoRepo.findOne({ where: { id }, relations: ['evento'] });
    if (!sessao) throw new NotFoundException(`Sessão #${id} não encontrada`);
    return sessao;
  }

  async findByEvento(eventoId: number): Promise<Sessao[]> {
    return this.sessaoRepo.find({
      where: { evento: { id: eventoId } },
      relations: ['evento'],
    });
  }

  async create(data: Partial<Sessao> & { eventoId: number; speakerId?: number }): Promise<Sessao> {
    const { eventoId, tipo, speakerId, ...rest } = data;
    const evento = await this.eventoRepo.findOne({ where: { id: eventoId } });
    if (!evento) throw new NotFoundException(`Evento #${eventoId} não encontrado`);
    const sessao = this.sessaoRepo.create({ ...rest, tipo, evento });
    if (speakerId) {
      const user = await this.usuarioRepo.findOne({ where: { id: speakerId } });
      if (!user) throw new NotFoundException(`Usuario #${speakerId} não encontrado`);
      sessao.speakers = [user];
    }
    return this.sessaoRepo.save(sessao);
  }

  async update(
    id: number,
    data: Partial<Sessao> & { eventoId?: number; speakerId?: number },
  ): Promise<Sessao> {
    const sessao = await this.findOne(id);
    if (data.eventoId) {
      const ev = await this.eventoRepo.findOne({ where: { id: data.eventoId } });
      if (!ev) throw new NotFoundException(`Evento #${data.eventoId} não encontrado`);
      sessao.evento = ev;
    }
    if (data.speakerId) {
      const user = await this.usuarioRepo.findOne({ where: { id: data.speakerId } });
      if (!user) throw new NotFoundException(`Usuario #${data.speakerId} não encontrado`);
      sessao.speakers = [user];
    }
    Object.assign(sessao, data);
    return this.sessaoRepo.save(sessao);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.sessaoRepo.delete(id);
  }
}