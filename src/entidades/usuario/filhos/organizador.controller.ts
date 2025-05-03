import {
    Body,
    Controller,
    Param,
    ParseIntPipe,
    Patch,
    Post,
  } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrganizadorService } from './organizador.service';
import { Organizador } from './organizador.entity';
import { Usuario } from '../usuario.entity';
import { BaseUsuarioController } from '../base-usuario.controller';
  
  @ApiTags('organizer')
  @Controller('users/organizer')
  export class OrganizadorController extends BaseUsuarioController<OrganizadorService> {

    constructor(protected readonly service: OrganizadorService) {
      super(service);
    }
  
    @Post()
        @ApiOperation({ summary: 'Criar organizador' })
        @ApiConsumes('application/x-www-form-urlencoded')
        @ApiBody({
            schema: {
                type: 'object',
                properties: {
                    nome: { type: 'string', example: 'Maria Silva' },
                    email: { type: 'string', format: 'email', example: 'maria@example.com' },
                    nivelAcesso: { type: 'string', example: 'admin' },
                },
                required: ['nome', 'email'],
            }
        })
        @ApiCreatedResponse({ type: Organizador })
        create(@Body() dto: Partial<Organizador>): Promise<Usuario> {
            return this.service.create(dto);
        }
  }
  