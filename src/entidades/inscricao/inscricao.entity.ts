import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Usuario } from '../usuario/usuario.entity';
import { Evento } from '../evento/evento.entity';
import { Sessao } from '../sessao/sessao.entity';
import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { BaseEntity } from '../entidade-base/base.entity';
import { InscricaoTipo } from './inscricao.enum';

@Entity()
export class Inscricao extends BaseEntity {

    @ApiProperty({ description: 'Data da inscrição', example: '2023-10-01T12:00:00Z' })
    @Column({ type: 'timestamp' })
    dataInscricao: Date;

    @ApiProperty({ description: 'Tipo de inscrição', enum: InscricaoTipo })
    @Column({ type: 'enum', enum: InscricaoTipo })
    status: string;

    @ApiHideProperty()
    @ManyToOne(() => Usuario, u => u.inscricoes)
    usuario: Usuario;

    @ApiHideProperty()
    @ManyToOne(() => Evento, e => e.inscricoes)
    evento: Evento;

    @ApiHideProperty()
    @ManyToOne(() => Sessao, s => s.inscricoes, { nullable: true })
    sessao?: Sessao;
}
