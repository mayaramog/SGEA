import {
    Body,
    Controller,
    Param,
    ParseIntPipe,
    Patch,
    Post,
  } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Usuario } from '../usuario.entity';
import { ParticipanteService } from './participante.service';
import { Participante } from './participante.entity';
import { BaseUsuarioController } from '../base-usuario.controller';
  
  @ApiTags('participant')
  @Controller('users/participant')
  export class ParticipanteController extends BaseUsuarioController<ParticipanteService> {

    constructor(protected readonly service: ParticipanteService) {
      super(service);
    }
    @Post()
        @ApiOperation({ summary: 'Criar participante' })
        @ApiConsumes('application/x-www-form-urlencoded')
        @ApiBody({
            schema: {
                type: 'object',
                properties: {
                    nome: { type: 'string', example: 'Gustavo Cortez' },
                    email: { type: 'string', format: 'email', example: 'gustavo@example.com' },
                    dataInscricao: { type: 'string', format: 'date-time', example: '2023-05-01T10:00:00Z' },
                },
                required: ['nome', 'email'],
            }
        })
    @ApiCreatedResponse({ type: Participante })
    create(@Body() dto: Partial<Participante>): Promise<Usuario> {
        return this.service.create(dto);
    }      
}
  