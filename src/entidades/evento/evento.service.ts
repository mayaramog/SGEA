import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Evento } from './evento.entity';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { EventoStatus } from './evento.status.enum';

@Injectable()
export class EventoService {
  constructor(
    @InjectRepository(Evento)
    private readonly eventoRepo: Repository<Evento>,
  ) {}

  async create(dto: CreateEventoDto): Promise<Evento> {
    const evento = this.eventoRepo.create({
      ...dto,
      status: EventoStatus.Iniciado, 
    });
    return this.eventoRepo.save(evento);
  }

  async findAllPaginated({
    page = 1,
    limit = 20,
    sort,
  }: { page?: number; limit?: number; sort?: string }) {
    const skip = (page - 1) * limit;

    if (sort) {
      const validColumns = this.eventoRepo.metadata.columns.map(col => col.propertyName);
      if (!validColumns.includes(sort)) {
        throw new BadRequestException(`Campo de ordenação '${sort}' inválido.`);
      }
    }

    const [content, total] = await this.eventoRepo.findAndCount({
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

  async findOne(id: number): Promise<Evento> {
    const evento = await this.eventoRepo.findOne({ where: { id } });
    if (!evento) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
    return evento;
  }

  async update(id: number, user: any, dto: UpdateEventoDto): Promise<Evento> {
    const evento = await this.eventoRepo.findOne({ where: { id } });
    if (!evento) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
    if(user.id != evento.organizador.id){
      throw new BadRequestException('Você não é organizador desse evento');
    }
    await this.eventoRepo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number, user: any): Promise<void> {
    const evento = await this.eventoRepo.findOne({ where: { id } });
    if (!evento) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
    if(user.id != evento.organizador.id){
      throw new BadRequestException('Você não é organizador desse evento');
    }
    const result = await this.eventoRepo.delete(id);
  }
}
