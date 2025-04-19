import { ChildEntity, Column } from 'typeorm';
import { Usuario } from '../usuario.entity';

@ChildEntity('palestrante')
export class Palestrante extends Usuario {
    @Column({ nullable: true })
    curriculoLattes: string;
}