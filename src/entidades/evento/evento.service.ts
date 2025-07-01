import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Evento } from './evento.entity';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { EventoStatus } from './evento.status.enum';
import { CertificadoService } from '../certificado/certificado.service';

@Injectable()
export class EventoService {
  constructor(
    @InjectRepository(Evento)
    private readonly eventoRepo: Repository<Evento>,
    private readonly certificadoService: CertificadoService,
  ) {}

  async create(dto: CreateEventoDto, organizadorId: number): Promise<Evento> {
    const evento = this.eventoRepo.create({
      ...dto,
      status: EventoStatus.Iniciado,
      organizador: { id: organizadorId } as any,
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
      relations: ['organizador'],
      select: {
        organizador: {
          id: true,
          nome: true
        }
      }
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
    const evento = await this.eventoRepo.findOne({ 
      where: { id },
      relations: ['organizador'],
      select: {
        organizador: {
          id: true,
          nome: true
        }
      }
    });
    if (!evento) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
    return evento;
  }

  async update(id: number, dto: UpdateEventoDto, organizadorId: number): Promise<Evento> {
    const evento = await this.eventoRepo.findOne({ 
      where: { id },
      relations: ['organizador']
    });
    
    if (!evento) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
    
    if (evento.organizador.id !== organizadorId) {
      throw new BadRequestException('Você só pode editar eventos que você é organizador');
    }
    
    await this.eventoRepo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number, organizadorId: number): Promise<void> {
    const evento = await this.eventoRepo.findOne({ 
      where: { id },
      relations: ['organizador']
    });
    
    if (!evento) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
    
    if (evento.organizador.id !== organizadorId) {
      throw new BadRequestException('Você só pode excluir eventos que você é organizador');
    }
    
    await this.eventoRepo.delete(id);
  }

  async finalizeEvent(id: number, organizadorId: number) {
    const evento = await this.findOne(id);
    
    if (evento.organizador.id !== organizadorId) {
      throw new BadRequestException('Você só pode finalizar eventos que você criou');
    }
    
    if (evento.status === EventoStatus.Finalizado) {
      throw new BadRequestException('Esse evento já foi finalizado');
    }

    await this.eventoRepo.update(id, { status: EventoStatus.Finalizado });
    
    // Emitir certificados automaticamente ao finalizar um evento
    await this.certificadoService.issueEventCertificates(id);
    
    return {
      id: evento.id,
      nome: evento.nome,
      status: 'finalizado',
      message: 'Evento finalizado com sucesso. Certificados emitidos automaticamente.'
    };
  }

  /*
  async generateEventReport(id: number, organizadorId: number) {
    const evento = await this.eventoRepo.findOne({ 
      where: { id },
      relations: ['organizador']
    });

    if (!evento) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
    
    if (evento.organizador.id !== organizadorId) {
      throw new BadRequestException('Você só pode visualizar o relatório do evento que você é organizador');
    }

    return {
      id: evento.id,
      nome: evento.nome,
      status: evento.status,
      inscricoes: evento.inscricoes.length,
      sessoes: evento.sessoes.length,
      certificados: evento.certificados.length
    };
  }
    */
}
