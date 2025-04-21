import { ChildEntity, Column } from 'typeorm';
import { Usuario } from '../usuario.entity';

@ChildEntity('participante')
export class Participante extends Usuario {
    @Column({ type: 'timestamp', nullable: true })
    dataInscricao: Date;
}