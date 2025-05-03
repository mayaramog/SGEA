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
import { PalestranteService } from './palestrante.service';
import { Palestrante } from './palestrante.entity';
import { BaseUsuarioController } from '../base-usuario.controller';
  
  @ApiTags('speaker')
  @Controller('users/speaker')
  export class PalestranteController extends BaseUsuarioController<PalestranteService> {

    constructor(protected readonly service: PalestranteService) {
      super(service);
    }

    @Post()
        @ApiOperation({ summary: 'Criar palestrante' })
        @ApiConsumes('application/x-www-form-urlencoded')
        @ApiBody({
            schema: {
                type: 'object',
                properties: {
                    nome: { type: 'string', example: 'João Pereira' },
                    email: { type: 'string', format: 'email', example: 'joao@example.com' },
                    curriculoLattes: { type: 'string', example: 'http://lattes.cnpq.br/123456789' },
                },
                required: ['nome', 'email'],
            }
        })
    @ApiCreatedResponse({ type: Palestrante })
    create(@Body() dto: Partial<Palestrante>): Promise<Usuario> {
        return this.service.create(dto);
    }
            
  }
  