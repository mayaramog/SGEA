import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inscricao } from './inscricao.entity';
import { Usuario } from '../usuario/usuario.entity';
import { Evento } from '../evento/evento.entity';
import { CreateInscricaoDto } from './dto/create-inscricao.dto';
import { UpdateInscricaoDto } from './dto/update-inscricao.dto';

@Injectable()
export class InscricaoService {
    constructor(
        @InjectRepository(Inscricao)
        private inscricaoRepo: Repository<Inscricao>,
        @InjectRepository(Usuario)
        private usuarioRepo: Repository<Usuario>,
        @InjectRepository(Evento)
        private eventoRepo: Repository<Evento>,
    ) {}

    async create(dto: CreateInscricaoDto): Promise<Inscricao> {
        const usuario = await this.usuarioRepo.findOne({ where: { id: dto.usuarioId } });
        if (!usuario) throw new NotFoundException('Usuário não encontrado');
        const evento = await this.eventoRepo.findOne({ where: { id: dto.eventoId } });
        if (!evento) throw new NotFoundException('Evento não encontrado');

        const nova = this.inscricaoRepo.create({
        usuario,
        evento,
        dataInscricao: dto.dataInscricao ?? new Date(),
        status: dto.status ?? 'PENDENTE',
        });
        return this.inscricaoRepo.save(nova);
    }

    findAll(): Promise<Inscricao[]> {
        return this.inscricaoRepo.find({ relations: ['usuario', 'evento'] });
    }

    async findOne(id: number): Promise<Inscricao> {
        const inscricao = await this.inscricaoRepo.findOne({
        where: { id },
        relations: ['usuario', 'evento'],
        });
        if (!inscricao) throw new NotFoundException('Inscrição não encontrada');
        return inscricao;
    }

    async update(id: number, dto: UpdateInscricaoDto): Promise<Inscricao> {
        const inscricao = await this.findOne(id);
        if (dto.usuarioId) {
        const usuario = await this.usuarioRepo.findOne({ where: { id: dto.usuarioId } });
        if (!usuario) throw new NotFoundException('Usuário não encontrado');
        inscricao.usuario = usuario;
        }
        if (dto.eventoId) {
        const evento = await this.eventoRepo.findOne({ where: { id: dto.eventoId } });
        if (!evento) throw new NotFoundException('Evento não encontrado');
        inscricao.evento = evento;
        }
        if (dto.dataInscricao) inscricao.dataInscricao = dto.dataInscricao;
        if (dto.status) inscricao.status = dto.status;
        return this.inscricaoRepo.save(inscricao);
    }

    async remove(id: number): Promise<void> {
        const res = await this.inscricaoRepo.delete(id);
        if (!res.affected) throw new NotFoundException('Inscrição não encontrada');
    }
}
