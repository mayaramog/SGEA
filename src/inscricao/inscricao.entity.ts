import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Usuario } from '../usuario/usuario.entity';
import { Evento } from '../evento/evento.entity';

@Entity()
export class Inscricao {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'timestamp' })
    dataInscricao: Date;

    @Column({ type: 'enum', enum: ['PENDENTE', 'CONFIRMADA', 'CANCELADA'] })
    status: string;

    @ManyToOne(() => Usuario, u => u.inscricoes)
    usuario: Usuario;

    @ManyToOne(() => Evento, e => e.inscricoes)
    evento: Evento;
}
