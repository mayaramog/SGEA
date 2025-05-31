import { ChildEntity } from 'typeorm';
import { Sessao } from '../sessao.entity';

@ChildEntity('minicurso')
export class Minicurso extends Sessao {}
