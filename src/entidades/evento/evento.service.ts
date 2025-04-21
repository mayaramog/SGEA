import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Evento } from './evento.entity';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';

@Injectable()
export class EventoService {
  constructor(
    @InjectRepository(Evento)
    private readonly eventoRepo: Repository<Evento>,
  ) {}

  async create(dto: CreateEventoDto): Promise<Evento> {
    const evento = this.eventoRepo.create(dto);
    return this.eventoRepo.save(evento);
  }

  findAll(): Promise<Evento[]> {
    return this.eventoRepo.find();
  }

  async findOne(id: number): Promise<Evento> {
    const evento = await this.eventoRepo.findOne({ where: { id } });
    if (!evento) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
    return evento;
  }

  async update(id: number, dto: UpdateEventoDto): Promise<Evento> {
    await this.eventoRepo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.eventoRepo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
  }
}
