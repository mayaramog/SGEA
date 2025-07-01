import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Usuario } from '../usuario/usuario.entity';
import { Evento } from '../evento/evento.entity';
import { Sessao } from '../sessao/sessao.entity';
import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { BaseEntity } from '../entidade-base/base.entity';
import { CertificadoStatus } from './certificado.status.enum';

@Entity()
export class Certificado extends BaseEntity{

    @Column({ type: 'uuid', unique: true, generated: 'uuid' })
    codigoValidacao: string;

    @ApiProperty({ description: 'Nome do usuário que recebeu o certificado', example: 'Gustavo Cortez' })
    @Column()
    nomeUsuario: string;

    @ApiProperty({ description: 'Nome do evento associado ao certificado', example: 'Conferência de Tecnologia' })
    @Column()
    nomeEventoSessao: string;

    @ApiProperty({ description: 'Data de emissão do certificado', example: '2023-10-01T12:00:00Z' })
    @Column({ type: 'timestamp' })
    dataEmissao: Date;

    @ApiProperty({ description: 'Status do Certificado', enum: CertificadoStatus })
    @Column({ type: 'enum', enum: CertificadoStatus })
    status: string;

    @ApiHideProperty()
    @ManyToOne(() => Usuario, u => u.certificados)
    usuario: Usuario;

    @ApiHideProperty()
    @ManyToOne(() => Evento, e => e.certificados)
    evento: Evento;

    @ApiHideProperty()
    @ManyToOne(() => Sessao, { nullable: true })
    @JoinColumn({ name: 'sessaoId' })
    sessao?: Sessao;
}
