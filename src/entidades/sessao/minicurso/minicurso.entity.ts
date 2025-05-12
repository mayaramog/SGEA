import { ChildEntity, Column } from 'typeorm';
import { Sessao } from '../sessao.entity';

@ChildEntity('minicurso')
export class Minicurso extends Sessao {
    @Column()
    capacidadeMaxima: number;
}
