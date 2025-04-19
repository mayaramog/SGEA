import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Usuario } from '../usuario/usuario.entity';
import { Evento } from '../evento/evento.entity';

@Entity()
export class Certificado {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'uuid', unique: true, generated: 'uuid' })
    codigoValidacao: string;

    @Column()
    nomeUsuario: string;

    @Column()
    nomeEventoSessao: string;

    @Column({ type: 'timestamp' })
    dataEmissao: Date;

    @ManyToOne(() => Usuario, u => u.certificados)
    usuario: Usuario;

    @ManyToOne(() => Evento, e => e.certificados)
    evento: Evento;
}
