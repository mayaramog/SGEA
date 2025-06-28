import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Certificado } from './certificado.entity';
import { CreateCertificadoDto } from './dto/create-certificado.dto';
import { UpdateCertificadoDto } from './dto/update-certificado.dto';
import * as puppeteer from 'puppeteer'; // Gerar PDFs
import * as fs from 'fs'; // Ler HTML
import * as path from 'path'; // Caminhos de arquivos
import { Evento } from '../evento/evento.entity';
import { Usuario } from '../usuario/usuario.entity';
import { Sessao } from '../sessao/sessao.entity';

@Injectable()
export class CertificadoService {
    constructor(
        @InjectRepository(Certificado)
        private readonly repo: Repository<Certificado>,
    ) {}

    async create(dto: CreateCertificadoDto): Promise<Certificado> {
        const cert = this.repo.create(dto);
        return this.repo.save(cert);
    }

    findAll(): Promise<Certificado[]> {
        return this.repo.find({ relations: ['usuario', 'evento'] });
    }

    async findOne(id: number): Promise<Certificado> {
        const cert = await this.repo.findOne({ where: { id }, relations: ['usuario', 'evento'] });
        if (!cert) throw new NotFoundException(`Certificado #${id} not found`);
        return cert;
    }

    /*
    async update(id: number, dto: UpdateCertificadoDto): Promise<Certificado> {
        await this.repo.update(id, dto);
        return this.findOne(id);
    }

    async toIssueEventCertificates(eventoId: number): Promise<void> {
        
        // Certificados para participantes

        // Certificados para palestrantes
    }

    private async createCertificate(usuario: Usuario, evento: Evento, tipo: string, sessao?: Sessao): Promise<void> {

    }

    async generatePDF(id: number): Promise<Buffer> {
        
    }
    */
}
