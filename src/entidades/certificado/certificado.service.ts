import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Certificado } from './certificado.entity';
import { CertificadoStatus } from './certificado.status.enum';
import * as puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';
import { Evento } from '../evento/evento.entity';
import { Usuario } from '../usuario/usuario.entity';
import { Sessao } from '../sessao/sessao.entity';
import { Inscricao } from '../inscricao/inscricao.entity';
import { InscricaoStatus } from '../inscricao/inscricao.status.enum';
import { EventoStatus } from '../evento/evento.status.enum';

@Injectable()
export class CertificadoService {
    constructor(
        @InjectRepository(Certificado)
        private readonly repo: Repository<Certificado>,
        @InjectRepository(Evento)
        private readonly eventoRepo: Repository<Evento>,
        @InjectRepository(Inscricao)
        private readonly inscricaoRepo: Repository<Inscricao>,
        @InjectRepository(Usuario)
        private readonly usuarioRepo: Repository<Usuario>,
    ) {}

    async findByParticipant(usuarioId: number, currentUserId: number): Promise<Certificado[]> {
        if (usuarioId !== currentUserId) {
            throw new BadRequestException('Você só pode acessar seus próprios certificados');
        }
        const participante = await this.usuarioRepo.findOne({ where: { id: usuarioId } });
        console.log(participante);
        if (!participante?.dataInscricao) {
            throw new BadRequestException(`O usuário não é um participante`);
        }
        return this.repo.find({ 
            where: { usuario: { id: usuarioId } },
            relations: ['usuario', 'evento', 'sessao'],
            select: {
                id: true,
                codigoValidacao: true,
                usuario: {
                    id: true,
                    nome: true
                },
                evento: {
                    id: true,
                    nome: true
                },
                sessao: {
                    id: true,
                    tipo: true,
                    titulo: true
                }
            }
        });
    }

    async findBySpeaker(usuarioId: number, currentUserId: number): Promise<Certificado[]> {
        if (usuarioId !== currentUserId) {
            throw new BadRequestException('Você só pode acessar seus próprios certificados');
        }
        const palestrante = await this.usuarioRepo.findOne({ where: { id: usuarioId } });
        if (!palestrante?.curriculoLattes) {
            throw new BadRequestException(`O usuário não é um palestrante`);
        }
        return this.repo.find({ 
            where: { usuario: { id: usuarioId } },
            relations: ['usuario', 'evento', 'sessao', 'sessao.palestrante'],
            select: {
                id: true,
                codigoValidacao: true,
                usuario: {
                    id: true,
                    nome: true
                },
                evento: {
                    id: true,
                    nome: true
                },
                sessao: {
                    id: true,
                    tipo: true,
                    titulo: true,
                }
            }
        }).then(certificados => 
            certificados.filter(cert => 
                cert.sessao && cert.sessao.palestrante && cert.sessao.palestrante.id === usuarioId
            )
        );
    }

    async findOne(id: number): Promise<Certificado> {
        const cert = await this.repo.findOne({ 
            where: { id },
            relations: ['usuario', 'evento', 'sessao', 'sessao.palestrante'] 
        });
        if (!cert) throw new NotFoundException(`Certificado #${id} not found`);
        return cert;
    }

    async findByCode(codigo: string): Promise<Certificado | null> {
        return this.repo.findOne({
            where: { codigoValidacao: codigo },
            relations: ['usuario', 'evento', 'sessao']
        });
    }

    async issueEventCertificates(eventoId: number): Promise<void> {
        const evento = await this.eventoRepo.findOne({
            where: { id: eventoId },
            relations: ['inscricoes', 'inscricoes.usuario', 'inscricoes.sessao', 'sessoes', 'sessoes.palestrante']
        });

        if (!evento) throw new NotFoundException(`Evento ${eventoId} not found`);
        if (evento.status !== EventoStatus.Finalizado) {
            throw new BadRequestException('Certificados só podem ser emitidos após finalização do evento');
        }

        // Agrupar inscrições por usuário
        const usuariosMap = new Map<number, { usuario: Usuario, sessoes: Sessao[] }>();
        
        for (const inscricao of evento.inscricoes.filter(i => i.status === InscricaoStatus.Confirmada)) {
            const userId = inscricao.usuario.id;
            if (!usuariosMap.has(userId)) {
                usuariosMap.set(userId, { usuario: inscricao.usuario, sessoes: [] });
            }
            if (inscricao.sessao) {
                const userData = usuariosMap.get(userId);
                if (userData) {
                    userData.sessoes.push(inscricao.sessao);
                }
            }
        }

        // Gerar certificados para cada participante
        for (const { usuario, sessoes } of usuariosMap.values()) {
            // Certificado geral do evento
            await this.createCertificate(usuario, evento, undefined);
            
            // Certificados para cada sessão que o participante está inscrito
            for (const sessao of sessoes) {
                await this.createCertificate(usuario, evento, sessao);
            }
        }

        // Certificados para palestrantes
        for (const sessao of evento.sessoes) {
            if (sessao.palestrante) {
                await this.createCertificate(sessao.palestrante, evento, sessao);
            }
        }
    }

    private async createCertificate(usuario: Usuario, evento: Evento, sessao?: Sessao): Promise<void> {
        const whereClause: any = { usuario: { id: usuario.id }, evento: { id: evento.id } };
        if (sessao) {
            whereClause.sessao = { id: sessao.id };
        } else {
            whereClause.sessao = null;
        }
        
        const newCert = await this.repo.findOne({ where: whereClause });
        if (newCert) return;

        const certificado = this.repo.create({
            nomeUsuario: usuario.nome,
            nomeEventoSessao: sessao ? `${evento.nome} - ${sessao.titulo}` : evento.nome,
            dataEmissao: new Date(),
            status: CertificadoStatus.Valido,
            usuario,
            evento,
            sessao
        });

        await this.repo.save(certificado);
    }

    async generatePDF(id: number): Promise<Buffer> {
        try {
            const cert = await this.findOne(id);
            
            // Verifica palestrante
            const isPalestrante = cert.sessao && cert.sessao.palestrante && cert.sessao.palestrante.id === cert.usuario.id;
            
            const templateDir = path.join(process.cwd(), 'templates');

            let templatePath: string;

            if (isPalestrante) {
                templatePath = path.join(templateDir, 'certificado-palestrante.html');
            } else if (cert.sessao) {
                templatePath = path.join(templateDir, 'certificado-participante.html');
            } else {
                templatePath = path.join(templateDir, 'certificado-participante-evento.html');
            }

            if (!fs.existsSync(templatePath)) {
                throw new NotFoundException(`Template não encontrado: ${templatePath}`);
            }

            let html = fs.readFileSync(templatePath, 'utf8');
            
            if (isPalestrante) {
                html = html.replace('{{nomeUsuario}}', cert.nomeUsuario)
                           .replace('{{nomePalestra}}', cert.sessao?.titulo || '')
                           .replace('{{nomeEvento}}', cert.evento.nome)
                           .replace('{{dataInicioEvento}}', cert.evento.data.toLocaleDateString('pt-BR'))
                           .replace('{{dataFinalEvento}}', cert.dataEmissao.toLocaleDateString('pt-BR'))
                           .replace('{{codigoValidacao}}', cert.codigoValidacao);
            } else if (cert.sessao) {
                html = html.replace('{{nomeUsuario}}', cert.nomeUsuario)
                           .replace('{{tipoSessao}}', 'Sessão')
                           .replace('{{nomeSessao}}', cert.sessao.titulo)
                           .replace('{{nomeEvento}}', cert.evento.nome)
                           .replace('{{dataInicioEvento}}', cert.evento.data.toLocaleDateString('pt-BR'))
                           .replace('{{dataFinalEvento}}', cert.dataEmissao.toLocaleDateString('pt-BR'))
                           .replace('{{codigoValidacao}}', cert.codigoValidacao);
            } else {
                html = html.replace('{{nomeUsuario}}', cert.nomeUsuario)
                           .replace('{{nomeEvento}}', cert.evento.nome)
                           .replace('{{dataInicioEvento}}', cert.evento.data.toLocaleDateString('pt-BR'))
                           .replace('{{dataFinalEvento}}', cert.dataEmissao.toLocaleDateString('pt-BR'))
                           .replace('{{codigoValidacao}}', cert.codigoValidacao);
            }

            const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
            const page = await browser.newPage();
            await page.setContent(html);
            const pdf = await page.pdf({ format: 'A4' });
            await browser.close();

            return Buffer.from(pdf);
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            throw new BadRequestException(`Erro ao gerar PDF: ${error.message}`);
        }
    }

    async validateCertificate(codigo: string, userId: number) {
        const cert = await this.findByCode(codigo);

        if (!cert) {
            return { valid: false, message: 'Certificado não encontrado/inválido.' };
        }

        if (cert.usuario.id !== userId) {
            throw new BadRequestException('Você só pode validar seus próprios certificados');
        }

        if (cert.status === CertificadoStatus.Revogado) {
            return { valid: false, message: 'Certificado revogado.' };
        }

        if (cert.status === CertificadoStatus.Valido) {
            return { valid: true, message: 'Certificado válido.' };
        }
        return {
            codigo: cert.codigoValidacao,
            status: cert.status,
            dataEmissao: cert.dataEmissao
        };
    }

    async revokeCertificate(id: number, userId: number): Promise<{ message: string }> {
        const cert = await this.repo.findOne({ 
            where: { id },
            relations: ['usuario']
        });
        if (!cert) throw new NotFoundException(`Certificado #${id} not found`);
        
        if (cert.usuario.id !== userId) {
            throw new BadRequestException('Você só pode revogar seus próprios certificados');
        }
        
        if (cert.status === CertificadoStatus.Revogado) {
            throw new BadRequestException('Certificado já foi revogado');
        }

        await this.repo.update(id, { status: CertificadoStatus.Revogado });
        return { message: 'Certificado revogado com sucesso' };
    }

    async downloadPDF(id: number, userId: number, res: any): Promise<void> {
        const cert = await this.findOne(id);
        
        if (cert.usuario.id !== userId) {
            throw new BadRequestException('Você só pode baixar seus próprios certificados');
        }
        
        const pdf = await this.generatePDF(id);
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="certificado-${id}.pdf"`
        });
        res.send(pdf);
    }
}
