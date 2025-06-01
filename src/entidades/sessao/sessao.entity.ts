import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import {
Entity,
PrimaryGeneratedColumn,
Column,
TableInheritance,
ManyToOne,
ManyToMany,
JoinTable,
OneToMany,
} from 'typeorm';
import { Evento } from '../evento/evento.entity';
import { SessaoTipo } from './sessao.enum';
import { BaseEntity } from '../entidade-base/base.entity';
import { Usuario } from '../usuario/usuario.entity';
import { Inscricao } from '../inscricao/inscricao.entity';

@Entity()
@TableInheritance({ column: { name: 'type', type: 'varchar' } })
export abstract class Sessao extends BaseEntity {
    @ApiProperty({ description: 'Título da sessão', example: 'Introdução ao NestJS' })
    @Column()
    titulo: string;

    @ApiProperty({ description: 'Descrição da sessão', example: 'Uma visão geral do framework, minicurso lecionado pelo especialista Gustavo Cortez de Paula', nullable: true })
    @Column({ nullable: true })
    descricao: string;

    @ApiProperty({ description: 'Duração em horas', example: 40 })
    @Column()
    duracao: number;

    @ApiHideProperty()
    @ManyToOne(() => Evento, e => e.sessoes)
    evento: Evento;

    @ApiProperty({
        description: 'Discriminador do subtipo de sessão',
        enum: SessaoTipo,
        example: 'minicurso',
    })
    @Column({ name: 'tipo' })
    tipo: SessaoTipo;

    @ApiProperty({ description: 'Palestrantes da sessão' })
    @ManyToMany(() => Usuario, u => u.sessionsAsSpeaker)
    @JoinTable({ name: 'sessao_speakers' })
    speakers: Usuario[];

    @ApiHideProperty()
    @OneToMany(() => Inscricao, i => i.sessao)
    inscricoes: Inscricao[];

    @ApiProperty({ description: 'Capacidade máxima da sessão', example: 30, nullable: true })
    @Column({ nullable: true })
    capacidadeMaxima?: number;

    @ApiProperty({ description: 'Incrição automática?', example: true, nullable: false, default: true })
    @Column({ type: 'boolean', default: true })
    inscricaoAutomatica: boolean;
}
