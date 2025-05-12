import { ChildEntity, Column } from 'typeorm';
import { Usuario } from '../usuario.entity';
import { ApiProperty } from '@nestjs/swagger';

@ChildEntity('participante')
export class Participante extends Usuario {
    @ApiProperty({ description: 'Data que o participante foi inscrito', example: '2023-01-01T12:00:00Z'})
    @Column({ type: 'timestamp', nullable: true })
    dataInscricao: Date;
}