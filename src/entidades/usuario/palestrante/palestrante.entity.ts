import { ChildEntity, Column } from 'typeorm';
import { Usuario } from '../usuario.entity';
import { ApiProperty } from '@nestjs/swagger';

@ChildEntity('palestrante')
export class Palestrante extends Usuario {
    @ApiProperty({ description: 'Url do CV lattes', example: 'https://lattes.cnpq.br' })
    @Column({ nullable: true })
    curriculoLattes: string;
}