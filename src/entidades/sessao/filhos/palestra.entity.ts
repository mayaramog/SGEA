import { ChildEntity } from 'typeorm';
import { Sessao } from '../sessao.entity';

@ChildEntity('palestra')
export class Palestra extends Sessao {}
