import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from 'typeorm';
import { Sessao } from '../sessao/sessao.entity';
import { Inscricao } from '../inscricao/inscricao.entity';
import { Certificado } from '../certificado/certificado.entity';
import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { Usuario } from '../usuario/usuario.entity';
import { BaseEntity } from '../entidade-base/base.entity';
import { EventoStatus } from './evento.status.enum';

@Entity()
export class Evento extends BaseEntity {

  @ApiProperty({ description: 'Nome do evento', example: 'Conferência de Tecnologia' })
  @Column()
  nome: string;

  @ApiProperty({ description: 'Descrição do evento', example: 'Uma conferência sobre as últimas tendências em tecnologia' })
  @Column()
  descricao: string;

  @ApiProperty({ description: 'Data de início do evento', example: '2023-10-01T10:00:00Z' })
  @Column({ type: 'timestamp' })
  data: Date;

  @ApiProperty({ description: 'Status do Evento', enum: EventoStatus })
  @Column({ type: 'enum', enum: EventoStatus })
  status: string;

  @ApiProperty({ description: 'Localização do evento', example: 'São Paulo, SP' })
  @Column({ nullable: true })
  local: string;

  @ApiProperty({ description: 'Link para mais informações', example: 'https://www.exemplo.com/evento' })
  @Column({ nullable: true })
  link: string;

  @ApiProperty({ description: 'Capacidade máxima do evento', example: 100 })
  @Column()
  capacidadeMaxima: number;

  @ApiHideProperty()
  @OneToMany(() => Sessao, s => s.evento)
  sessoes: Sessao[];

  @ApiHideProperty()
  @OneToMany(() => Inscricao, i => i.evento)
  inscricoes: Inscricao[];

  @ApiHideProperty()
  @OneToMany(() => Certificado, c => c.evento)
  certificados: Certificado[];

  @ApiProperty({ description: 'Organizador do evento', type: () => Usuario })
  @ManyToOne(() => Usuario, u => u.eventos)
  organizador: Usuario;
}