
import { Controller, Get, Param, Put, Delete, ParseIntPipe, Body, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiOkResponse, ApiNoContentResponse, ApiBody, ApiConsumes, ApiQuery, ApiBadRequestResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles/roles.guard';
import { Roles } from '../../auth/roles/roles.decorator';
import { Role } from '../../auth/roles/roles.enum';
import { SessaoService } from './sessao.service';
import { InscricaoService } from '../inscricao/inscricao.service';
import { Sessao } from './sessao.entity';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('sessions')
@Controller('sessions')
export class SessaoController {
  constructor(
    private readonly sessaoService: SessaoService,
    private readonly inscrService: InscricaoService, 
  ) {}

  @Get()
  @Roles(Role.Organizador, Role.Palestrante)
  @ApiOperation({ summary: 'Listar todas as sessões' })
  @ApiOkResponse({
    schema: {
      example: {
        content: [{
          id: 0,
          dateCreated: "2023-01-01T12:00:00Z",
          lastUpdated: "2023-01-02T12:00:00Z",
          titulo: "Introdução ao NestJS",
          descricao: "Uma visão geral do framework, minicurso lecionado pelo especialista Gustavo Cortez de Paula",
          duracao: 40,
          tipo: "minicurso",
          speakers: [
            "string"
          ],
          capacidadeMaxima: 30,
          inscricaoAutomatica: true
        }],
        meta: {
          totalItems: 30,
          itemCount: 20,
          totalPages: 2,
          currentPage: 1
        }
      }
    }
  })
  @ApiBadRequestResponse({
  description: 'Erro de campo não existente',
  schema: {
      example: {
      statusCode: 400,
      timestamp: '2025-06-29T23:14:10.092Z',
      path: '/sessions?sort=asdasda',
      method: 'GET',
      errorName: 'BadRequestException',
      message: 'Campo de ordenação sort inválido.'
      },
  },
  })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1, description: 'Número da página (padrão: 1)' })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 20, description: 'Número de itens por página (padrão: 20)' })
  @ApiQuery({ name: 'sort', type: String, required: false, example: '', description: 'Ordenação da lista (ex: titulo)' })
  findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('sort') sort?: string,
  ) {
    return this.sessaoService.findAllPaginated({ page, limit, sort });
  }


  @Get(':id')
  @Roles(Role.Organizador, Role.Palestrante)
  @ApiOperation({ summary: 'Obter sessão por ID' })
  @ApiOkResponse({ type: Sessao })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Sessao> {
    return this.sessaoService.findOne(id);
  }

  @Put(':id')
  @Roles(Role.Organizador)
  @ApiOperation({ summary: 'Atualizar sessão por ID' })
  @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
  @ApiBody({
      schema: {
      type: 'object',
      properties: {
          titulo: { type: 'string', example: 'Patterns em Node' },
          descricao: { type: 'string', example: 'Design patterns aplicados em backend.' },
          duracao : { type: 'number', description: 'Duração da palestra em horas', example: 2 },
          dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T11:00:00Z' },
      },
      required: ['titulo', 'dataHora', 'duracao'],
      }
  })
  @ApiOkResponse({type: Sessao})
  update(@Param('id', ParseIntPipe) id: number, @Body() data: Partial<Sessao>): Promise<Sessao> {
    return this.sessaoService.update(id, data);
  }
  
  @Delete(':id')
  @Roles(Role.Organizador)
  @ApiOperation({ summary: 'Remover sessão por ID' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.sessaoService.remove(id);
  }

  @Get(':id/participants')
  @Roles(Role.Organizador, Role.Palestrante)
  @ApiOperation({ summary: 'Listar participantes de uma sessão' })
  @ApiOkResponse({
    schema: {
      example: {
        content: [
          {
            id: 0,
            dateCreated: "2023-01-01T12:00:00Z",
            lastUpdated: "2023-01-02T12:00:00Z",
            nome: "Gustavo Cortez",
            email: "gustavo@example.com"
          }
        ],
        meta: {
          totalItems: 30,
          itemCount: 20,
          totalPages: 2,
          currentPage: 1
        }
      }
    }
  })
  @ApiBadRequestResponse({
  description: 'Erro de campo não existente',
  schema: {
      example: {
      statusCode: 400,
      timestamp: '2025-06-29T23:14:10.092Z',
      path: '/sessions/1/participants?sort=asdasda',
      method: 'GET',
      errorName: 'BadRequestException',
      message: 'Campo de ordenação sort inválido.'
      },
  },
  })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1, description: 'Número da página (padrão: 1)' })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 20, description: 'Número de itens por página (padrão: 20)' })
  @ApiQuery({ name: 'sort', type: String, required: false, example: '', description: 'Ordenação da lista (ex: nome)' })
  findParticipants(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('sort') sort?: string,
  ) {
    return this.inscrService.findParticipantsBySessionPaginated(id, { page, limit, sort });
  }
}
