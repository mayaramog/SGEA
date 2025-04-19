import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Sessao } from '../sessao/sessao.entity';
import { Inscricao } from '../inscricao/inscricao.entity';
import { Certificado } from '../certificado/certificado.entity';

@Entity()
export class Evento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nome: string;

  @Column()
  descricao: string;

  @Column({ type: 'timestamp' })
  data: Date;

  @Column({ nullable: true })
  local: string;

  @Column({ nullable: true })
  link: string;

  @Column()
  capacidadeMaxima: number;

  @OneToMany(() => Sessao, s => s.evento)
  sessoes: Sessao[];

  @OneToMany(() => Inscricao, i => i.evento)
  inscricoes: Inscricao[];

  @OneToMany(() => Certificado, c => c.evento)
  certificados: Certificado[];
}