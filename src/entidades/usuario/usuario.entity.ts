import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    TableInheritance,
    OneToMany,
    JoinTable,
    ManyToMany,
} from 'typeorm';
import { Inscricao } from '../inscricao/inscricao.entity';
import { Certificado } from '../certificado/certificado.entity';
import { Evento } from '../evento/evento.entity';
import { BaseEntity } from '../entidade-base/base.entity';
import { Sessao } from '../sessao/sessao.entity';
import { Role } from '../../auth/roles/roles.enum';

@Entity()
export abstract class Usuario extends BaseEntity {

    @ApiProperty({ description: 'Nome completo do usuário', example: 'Gustavo Cortez' })
    @Column()
    nome: string;

    @ApiProperty({ description: 'E‑mail único de acesso', example: 'gustavo@example.com' })
    @Column({ unique: true })
    email: string;

    @ApiProperty({ description: 'Nível de acesso do usuário', example: 'admin', required: false })
    @Column({ nullable: true })
    nivelAcesso?: string;

    @ApiProperty({ description: 'Link do Currículo Lattes', example: 'http://lattes.cnpq.br/123456789', required: false })
    @Column({ nullable: true })
    curriculoLattes?: string;

    @ApiProperty({ description: 'Data de inscrição do usuário', example: '2023-05-01T10:00:00Z', required: false })
    @Column({ type: 'timestamp', nullable: true })
    dataInscricao?: string;

    @ApiHideProperty()
    @OneToMany(() => Inscricao, i => i.usuario)
    inscricoes: Inscricao[];

    @ApiHideProperty()
    @OneToMany(() => Certificado, c => c.usuario)
    certificados: Certificado[];

    @ApiHideProperty()
    @OneToMany(() => Evento, e => e.organizador)
    eventos: Evento[];

    @ApiHideProperty()
    @ManyToMany(() => Sessao, s => s.speakers)
    sessionsAsSpeaker: Sessao[];

    @ApiProperty({ description: 'Senha de acesso', example: 'senha123' })
    @Column()
    senha: string;
}