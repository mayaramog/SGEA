import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    TableInheritance,
    OneToMany,
} from 'typeorm';
import { Inscricao } from '../inscricao/inscricao.entity';
import { Certificado } from '../certificado/certificado.entity';
import { UserRole } from './usuarios.enum';
import { Evento } from '../evento/evento.entity';

@Entity()
@TableInheritance({
    pattern: 'STI',
    column: { name: 'type', type: 'varchar' }
})
export abstract class Usuario {

    @ApiProperty({ description: 'Identificador único do usuário', example: 1 })
    @PrimaryGeneratedColumn()
    id: number;

    @ApiProperty({ description: 'Nome completo do usuário', example: 'Gustavo Cortez' })
    @Column()
    nome: string;

    @ApiProperty({ description: 'E‑mail único de acesso', example: 'gustavo@example.com' })
    @Column({ unique: true })
    email: string;

    @ApiHideProperty()
    @OneToMany(() => Inscricao, i => i.usuario)
    inscricoes: Inscricao[];

    @ApiHideProperty()
    @OneToMany(() => Certificado, c => c.usuario)
    certificados: Certificado[];

    @ApiProperty({ description: 'Discriminador do subtipo de usuário', enum: UserRole, example: 'participante'})
    @Column({ name: 'type' })
    type: UserRole;

    @OneToMany(() => Evento, e => e.organizador)
    eventos: Evento[];
}