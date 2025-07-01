import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Evento } from './evento.entity';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { EventoStatus } from './evento.status.enum';
import { CertificadoService } from '../certificado/certificado.service';
import * as puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';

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

  async generateEventReport(id: number, organizadorId: number) {
    const evento = await this.eventoRepo.findOne({ 
      where: { id },
      relations: ['organizador', 'sessoes', 'inscricoes', 'inscricoes.sessao']
    });

    if (!evento) {
      throw new NotFoundException(`Evento ${id} not found`);
    }
    
    if (evento.organizador.id !== organizadorId) {
      throw new BadRequestException('Você só pode visualizar o relatório do evento que você é organizador.');
    }

    if (evento.status !== EventoStatus.Finalizado) {
      throw new BadRequestException(`Não é possível acessar relatórios de eventos que ainda não foram finalizados.`);
    }

    // Contar inscrições por sessão
    const inscricoesPorSessao = evento.inscricoes.reduce((acc, inscricao) => {
      if (inscricao.sessao) {
        acc[inscricao.sessao.id] = (acc[inscricao.sessao.id] || 0) + 1;
      }
      return acc;
    }, {} as Record<number, number>);

    // Calcular duração total das sessões
    const duracaoTotal = evento.sessoes.reduce((total, sessao) => total + sessao.duracao, 0);

    return {
      organizador: {
        id: evento.organizador.id,
        nome: evento.organizador.nome
      },
      evento: {
        id: evento.id,
        nome: evento.nome,
        dataCriacao: evento.dateCreated,
        dataFinalizacao: evento.lastUpdated
      },
      sessoes: evento.sessoes.map(sessao => {
        const totalInscricoes = inscricoesPorSessao[sessao.id] || 0;
        const ocupacao = sessao.capacidadeMaxima ? 
          Math.round((totalInscricoes / sessao.capacidadeMaxima) * 100) : 0;
        
        return {
          id: sessao.id,
          titulo: sessao.titulo,
          tipo: sessao.tipo,
          totalInscricoes,
          ocupacao: `${ocupacao}%`
        };
      })
    };
  }

  async generateEventReportPDF(id: number, organizadorId: number): Promise<Buffer> {
    try {
      const reportData = await this.generateEventReport(id, organizadorId);
      
      const templatePath = path.join(process.cwd(), 'templates', 'relatorio-evento-admin.html');
      
      if (!fs.existsSync(templatePath)) {
        throw new NotFoundException(`Template não encontrado: ${templatePath}`);
      }
      
      let html = fs.readFileSync(templatePath, 'utf8');

      html = html.replace('{{organizadorId}}', reportData.organizador.id.toString())
                 .replace('{{organizadorNome}}', reportData.organizador.nome)
                 .replace('{{eventoId}}', reportData.evento.id.toString())
                 .replace('{{eventoNome}}', reportData.evento.nome)
                 .replace('{{dataCriacao}}', reportData.evento.dataCriacao.toLocaleDateString('pt-BR'))
                 .replace('{{dataFinalizacao}}', reportData.evento.dataFinalizacao.toLocaleDateString('pt-BR'))
                 .replace('{{sessoesDetalhes}}', 
                   reportData.sessoes.map(s => 
                     `<tr><td>${s.id}</td><td>${s.titulo}</td><td>${s.tipo}</td><td>${s.totalInscricoes}</td><td>${s.ocupacao}</td></tr>`
                   ).join('')
                 );
      
      const browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage'
        ]
      });
      
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      const pdf = await page.pdf({ 
        format: 'A4',
        printBackground: true
      });
      await browser.close();
      
      return Buffer.from(pdf);
    } catch (error) {
      throw new BadRequestException(`Erro ao gerar PDF do relatório: ${error.message}`);
    }
  }
}
