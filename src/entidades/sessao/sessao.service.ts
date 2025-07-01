import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sessao } from './sessao.entity';
import { Palestra } from './palestra/palestra.entity';
import { Minicurso } from './minicurso/minicurso.entity';
import { Evento } from '../evento/evento.entity';
import { Usuario } from '../usuario/usuario.entity';
import { InscricaoService } from '../inscricao/inscricao.service';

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
    private readonly inscrService: InscricaoService,
  ) {}

  async findAllPaginated({
    page = 1,
    limit = 20,
    sort,
  }: { page?: number; limit?: number; sort?: string }) {
    const skip = (page - 1) * limit;

    if (sort) {
      const validColumns = this.sessaoRepo.metadata.columns.map(col => col.propertyName);
      if (!validColumns.includes(sort)) {
        throw new BadRequestException(`Campo de ordenação '${sort}' inválido.`);
      }
    }

    const [content, total] = await this.sessaoRepo.findAndCount({
      take: limit,
      skip,
      order: sort ? { [sort]: 'ASC' } : {},
    });

    const totalPages = Math.ceil(total / limit);

    return {
      content,
      meta: {
        totalItems: total,
        itemCount: content.length,
        totalPages,
        currentPage: Number(page),
      },
    };
  }

  async findOne(id: number): Promise<Sessao> {
    const sessao = await this.sessaoRepo.findOne({ where: { id }, relations: ['evento'] });
    if (!sessao) throw new NotFoundException(`Sessão #${id} não encontrada`);
    return sessao;
  }

  async findByEventoPaginated(
    eventoId: number,
    { page = 1, limit = 20, sort }: { page?: number; limit?: number; sort?: string }
  ) {
    const skip = (page - 1) * limit;

    if (sort) {
      const validColumns = this.sessaoRepo.metadata.columns.map(col => col.propertyName);
      if (!validColumns.includes(sort)) {
        throw new BadRequestException(`Campo de ordenação '${sort}' inválido.`);
      }
    }

    const [content, total] = await this.sessaoRepo.findAndCount({
      where: { evento: { id: eventoId } },
      relations: ['evento'], 
      take: limit,
      skip,
      order: sort ? { [sort]: 'ASC' } : {},
    });

    const totalPages = Math.ceil(total / limit);

    return {
      content,
      meta: {
        totalItems: total,
        itemCount: content.length,
        totalPages,
        currentPage: Number(page),
      },
    };
  }


  async create(data: Partial<Sessao> & { eventoId: number; palestranteId?: number }): Promise<Sessao> {
    const { eventoId, tipo, palestranteId, ...rest } = data;
    const evento = await this.eventoRepo.findOne({ where: { id: eventoId } });
    if (!evento) throw new NotFoundException(`Evento #${eventoId} não encontrado`);

    const palestrante = await this.usuarioRepo.findOne({ where: { id: palestranteId } });
    if (!palestrante?.curriculoLattes) {
      throw new BadRequestException(`O usuário não é um palestrante`);
    }

    if (evento.status === 'Finalizado') {
      throw new BadRequestException(`Não é possível criar sessões em eventos finalizados`);
    }

    const sessao = this.sessaoRepo.create({ ...rest, tipo, evento, palestrante: palestrante});
    const saved = await this.sessaoRepo.save(sessao);

    if (saved.inscricaoAutomatica) {
      const mains = await this.inscrService.findMainEnrollments(eventoId);
      for (const ins of mains) {
        await this.inscrService.selectSession(ins.id, saved.id);
      }
    }

    return saved;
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

    if (sessao.evento.status === 'Finalizado') {
      throw new BadRequestException(`Não é possível atualizar sessões em eventos finalizados`);
    }

    if (data.speakerId) {
      const user = await this.usuarioRepo.findOne({ where: { id: data.speakerId } });
      if (!user) throw new NotFoundException(`Usuario #${data.speakerId} não encontrado`);
      sessao.palestrante = user;
    }
    Object.assign(sessao, data);
    return this.sessaoRepo.save(sessao);
  }

  async remove(id: number): Promise<void> {

    const sessao = await this.findOne(id);

    if (sessao.evento.status === 'Finalizado') {
      throw new BadRequestException(`Não é possível remover sessões em eventos finalizados`);
    }

    await this.findOne(id);
    await this.sessaoRepo.delete(id);
  }
}