import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import {
Entity,
PrimaryGeneratedColumn,
Column,
TableInheritance,
ManyToOne,
} from 'typeorm';
import { Evento } from '../evento/evento.entity';
import { SessaoTipo } from './sessao.enum';

@Entity()
@TableInheritance({ column: { name: 'type', type: 'varchar' } })
export abstract class Sessao {
    @ApiProperty({ description: 'Identificador da sessão', example: 123 })
    @PrimaryGeneratedColumn()
    id: number;

    @ApiProperty({ description: 'Título da sessão', example: 'Introdução ao NestJS' })
    @Column()
    titulo: string;

    @ApiProperty({ description: 'Descrição da sessão', example: 'Uma visão geral do framework', nullable: true })
    @Column({ nullable: true })
    descricao: string;

    @ApiProperty({ description: 'Duração em minutos', example: 90 })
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
}
