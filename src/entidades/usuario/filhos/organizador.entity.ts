import { ChildEntity, Column } from 'typeorm';
import { Usuario } from '../usuario.entity';

@ChildEntity('organizador')
export class Organizador extends Usuario {
    @Column({ nullable: true })
    nivelAcesso: string;
}