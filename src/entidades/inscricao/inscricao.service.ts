import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Inscricao } from './inscricao.entity';
import { Usuario } from '../usuario/usuario.entity';
import { Evento } from '../evento/evento.entity';
import { Sessao } from '../sessao/sessao.entity'; // novo
import { CreateInscricaoDto } from './dto/create-inscricao.dto';
import { UpdateInscricaoDto } from './dto/update-inscricao.dto';
import { SessaoTipo } from '../sessao/sessao.enum'; // para filtro de tipo
import { InscricaoStatus } from './inscricao.status.enum';
import { InscricaoTipo } from './inscricao.tipo.enum';

@Injectable()
export class InscricaoService {
    constructor(
        @InjectRepository(Inscricao)
        private inscrRepo: Repository<Inscricao>,
        @InjectRepository(Usuario)
        private userRepo: Repository<Usuario>,
        @InjectRepository(Evento)
        private eventRepo: Repository<Evento>,
        @InjectRepository(Sessao)
        private readonly sessaoRepo: Repository<Sessao>,
) {}

    async create(dto: CreateInscricaoDto, userAuth: any): Promise<Inscricao> {
        const { eventoId, sessaoId } = dto;
        const usuarioId = userAuth.id;
        const exists = await this.inscrRepo.findOne({
            where: { usuario: { id: usuarioId }, evento: { id: eventoId }, sessao: IsNull() },
        });
        if (exists) throw new ConflictException('Usuário já inscrito neste evento');
        const event = await this.eventRepo.findOne({ where: { id: eventoId } });
        if (!event) throw new NotFoundException('Evento não encontrado');
        const countEv = await this.inscrRepo.count({
            where: { evento: { id: eventoId }, sessao: IsNull() },
        });
        if (countEv >= event.capacidadeMaxima)
        throw new ConflictException('Não há vagas disponíveis no evento');
        const user = await this.userRepo.findOne({ where: { id: usuarioId } });
        if (!user) throw new NotFoundException('Usuário não encontrado');
        const main = this.inscrRepo.create({
            usuario: user,
            evento: event,
            dataInscricao: new Date(),
            tipo: InscricaoTipo.Evento,
            status: InscricaoStatus.Confirmada,
        });
        const savedMain = await this.inscrRepo.save(main);
        const autoList = await this.inscrRepo.manager
        .getRepository(Sessao)
        .find({ where: { evento: { id: eventoId }, inscricaoAutomatica: true} });
        for (const s of autoList) {

            const qtd = await this.inscrRepo.count({ where: { sessao: { id: s.id } } });
            if (qtd >= (s.capacidadeMaxima ?? Infinity)) {
                throw new ConflictException(
                    'Você não pode ser inscrito na sessão automática "${s.titulo}" pois ela já atingiu a capacidade máxima.',
                );
            }

            await this.inscrRepo.save(
                this.inscrRepo.create({
                usuario: user,
                evento: event,
                sessao: s,
                dataInscricao: new Date(),
                tipo: InscricaoTipo.Sessao,
                status: InscricaoStatus.Confirmada,
                }),
            );
        }
        if (sessaoId) {
            await this.selectSession(savedMain.id, sessaoId);
        }
        return savedMain;
    }

    async selectSession(enrollId: number, sessaoId: number, userAuth?: any): Promise<Inscricao> {
        const main = await this.inscrRepo.findOne({
        where: { id: enrollId },
            relations: ['usuario', 'evento', 'sessao'],
        });
        if(userAuth && main?.usuario.id != userAuth.id){
            throw new BadRequestException('Somente o proprio usuário pode se cadastrar na sessão')
        }
        // Verifica se a inscrição condiz a um evento, e não a uma sessao de um evento
        // Achei mais organizado dessa forma
        if (!main || main.sessao) throw new NotFoundException('Inscrição principal do evento não encontrada');


        const sess = await this.inscrRepo.manager
        .getRepository(Sessao)
        .findOne({ where: { id: sessaoId }, relations: ['evento'] });
        if (!sess) throw new NotFoundException('Sessão não encontrada');

        const usuario = await this.findParticipantByEvent(sess.evento.id, main.usuario.id);

        const verificaSessaoEvento = await this.findSessionByEvent(main.evento.id, sess.id);

        // checa capacidade da sessão
        const qtd = await this.inscrRepo.count({ where: { sessao: { id: sessaoId } } });
        if (qtd >= (sess.capacidadeMaxima ?? Infinity))
        throw new ConflictException('Não há vagas na sessão');

        // checa duplicata
        const dup = await this.inscrRepo.findOne({
            where: { usuario: { id: main.usuario.id }, sessao: { id: sessaoId } },
        });
        if (dup) throw new ConflictException('Já inscrito nesta sessão');

        // cria
        const ins = this.inscrRepo.create({
            usuario: main.usuario,
            evento: main.evento,
            sessao: sess,
            dataInscricao: new Date(),
            tipo: InscricaoTipo.Sessao,
            status: InscricaoStatus.Confirmada,
        });
        return this.inscrRepo.save(ins);
    }

    async findParticipantsByEventPaginated(
    eventoId: number,
    { page = 1, limit = 20, sort }: { page?: number; limit?: number; sort?: string }
    ) {
        const skip = (page - 1) * limit;

        if (sort) {
            const validColumns = this.userRepo.metadata.columns.map(col => col.propertyName);
            if (!validColumns.includes(sort)) {
            throw new BadRequestException(`Campo de ordenação '${sort}' inválido.`);
            }
        }

        const query = this.userRepo
            .createQueryBuilder('usuario')
            .innerJoin('usuario.inscricoes', 'inscricao')
            .innerJoin('inscricao.evento', 'evento')
            .where('evento.id = :eventoId', { eventoId })
            .andWhere('inscricao.sessaoId IS NULL');

        if (sort) {
            query.orderBy(`usuario.${sort}`, 'ASC');
        }

        query.skip(skip).take(limit);

        const [content, total] = await query.getManyAndCount();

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

    async findParticipantByEvent(eventoId: number, usuarioId: number): Promise<Usuario> {
        const inscricao = await this.inscrRepo.findOne({
            where: { evento: { id: eventoId }, usuario: { id: usuarioId }, sessao: IsNull() },
            relations: ['usuario'],
        });
        if (!inscricao) {
            throw new NotFoundException('O Usuário não está inscrito no Evento');
        }  
        return inscricao.usuario;
    }

    async findSessionByEvent(eventoId: number, id: number): Promise<Sessao> {
        const sessao = await this.sessaoRepo.findOne({ where: { id }, relations: ['evento'] });
        if(!sessao) throw new NotFoundException('A Sessão não existe');

        if(sessao?.evento.id != eventoId) {
            throw new NotFoundException('A Sessão não pertence ao evento que você esta inscrito');
        }  
        return sessao;
    }

    async findParticipantsBySessionPaginated(
    sessaoId: number,
    { page = 1, limit = 20, sort }: { page?: number; limit?: number; sort?: string }
    ) {
        const skip = (page - 1) * limit;

        if (sort) {
            const validColumns = this.userRepo.metadata.columns.map(col => col.propertyName);
            if (!validColumns.includes(sort)) {
            throw new BadRequestException(`Campo de ordenação '${sort}' inválido.`);
            }
        }

        const query = this.userRepo
            .createQueryBuilder('usuario')
            .innerJoin('usuario.inscricoes', 'inscricao')
            .innerJoin('inscricao.sessao', 'sessao')
            .where('sessao.id = :sessaoId', { sessaoId });

        if (sort) {
            query.orderBy(`usuario.${sort}`, 'ASC');
        }

        query.skip(skip).take(limit);

        const [content, total] = await query.getManyAndCount();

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

    findAll(): Promise<Inscricao[]> {
        return this.inscrRepo.find({ relations: ['usuario', 'evento'] });
    }

    async findOne(id: number): Promise<Inscricao> {
        const inscricao = await this.inscrRepo.findOne({
        where: { id },
        relations: ['usuario', 'evento'],
        });
        if (!inscricao) throw new NotFoundException('Inscrição não encontrada');
        return inscricao;
    }

    async update(id: number, dto: UpdateInscricaoDto): Promise<Inscricao> {
        const inscricao = await this.findOne(id);
        if (dto.usuarioId) {
        const usuario = await this.userRepo.findOne({ where: { id: dto.usuarioId } });
        if (!usuario) throw new NotFoundException('Usuário não encontrado');
        inscricao.usuario = usuario;
        }
        if (dto.eventoId) {
        const evento = await this.eventRepo.findOne({ where: { id: dto.eventoId } });
        if (!evento) throw new NotFoundException('Evento não encontrado');
        inscricao.evento = evento;
        }
        if (dto.dataInscricao) inscricao.dataInscricao = dto.dataInscricao;
        if (dto.status) inscricao.status = dto.status;
        return this.inscrRepo.save(inscricao);
    }

    async remove(id: number): Promise<void> {
        const inscricao = await this.inscrRepo.findOne({
        where: { id },
        relations: ['usuario', 'evento'],
        });
        if (!inscricao) throw new NotFoundException('Inscrição não encontrada');

        if (inscricao.tipo === InscricaoTipo.Sessao) {
            throw new BadRequestException('Inscrição selecionada é uma sessão de evento');
        }
        await this.inscrRepo.delete({
            tipo: InscricaoTipo.Sessao,
            evento: inscricao.evento,
            usuario: inscricao.usuario,
        });

        await this.inscrRepo.delete(id);
    }

    async removeSessao(id: number): Promise<void> {
        const inscricao = await this.inscrRepo.findOne({
        where: { id },
        relations: ['usuario', 'evento', 'sessao'],
        });
        if (!inscricao) throw new NotFoundException('Inscrição não encontrada');

        if (inscricao.tipo === InscricaoTipo.Evento) {
            throw new BadRequestException('Inscrição selecionada é de um evento');
        }
        const sessao = await this.sessaoRepo.findOne({ where: { id: inscricao.sessao?.id }});
        if(!sessao) throw new NotFoundException('A Sessão não existe');
        if(sessao.inscricaoAutomatica == true){
            throw new BadRequestException('Inscrição selecionada é obrigatória');
        }
        await this.inscrRepo.delete(id);
    }

    async findMainEnrollments(eventoId: number): Promise<Inscricao[]> {
        return this.inscrRepo.find({
            where: { evento: { id: eventoId }, sessao: IsNull() },
            relations: ['usuario'],
        });
    }
}
