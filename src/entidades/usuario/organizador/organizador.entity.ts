import { ChildEntity, Column } from 'typeorm';
import { Usuario } from '../usuario.entity';
import { ApiProperty } from '@nestjs/swagger';

@ChildEntity('organizador')
export class Organizador extends Usuario {
    @ApiProperty({ description: 'Nivel de acesso do Organizador'})
    @Column({ nullable: true })
    nivelAcesso: string;
}