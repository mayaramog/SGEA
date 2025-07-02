import { Controller, Get, Post, Body, Param, Patch, Delete, ParseIntPipe, Put, Query, UseGuards, Request, Res } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles/roles.guard';
import { Roles } from '../../auth/roles/roles.decorator';
import { Role } from '../../auth/roles/roles.enum';
import { EventoService } from './evento.service';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { Evento } from './evento.entity';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiNoContentResponse, ApiBody, ApiConsumes, ApiQuery, getSchemaPath, ApiBadRequestResponse } from '@nestjs/swagger';
import { SessaoService } from '../sessao/sessao.service';
import { InscricaoService } from '../inscricao/inscricao.service';
import { Sessao } from '../sessao/sessao.entity';
import { Usuario } from '../usuario/usuario.entity';
import { Response } from 'express';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('events')
@Controller('events')
export class EventoController {
  constructor(
    private readonly eventoService: EventoService,
    private readonly sessaoService: SessaoService,
    private readonly inscrService: InscricaoService,
  ) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.Organizador)
  @ApiOperation({ summary: 'Criar evento' })
  @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
  @ApiBody({
    schema: { 
      type: 'object',
      properties: {
        nome: { type: 'string', example: 'Evento de Tecnologia' },
        descricao: { type: 'string', example: 'Um evento sobre tecnologia.' },
        data: { type: 'string', format: 'date-time', example: '2023-05-01T10:00:00Z' },
        local: { type: 'string', example: 'São Paulo, SP' },
        capacidadeMaxima: { type: 'number', example: 100 },
        link: { type: 'string', example: 'https://www.exemplo.com/evento' },
      },
      required: ['nome', 'descricao' , 'data', 'capacidadeMaxima'],
    }
  })
  @ApiCreatedResponse({ type: Evento })
  create(@Body() dto: CreateEventoDto, @Request() req): Promise<Evento> {
    return this.eventoService.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os eventos' })
  @ApiOkResponse({
    schema: {
      example: {
        content: [{
            id: 0,
            dateCreated: "2023-01-01T12:00:00Z",
            lastUpdated: "2023-01-02T12:00:00Z",
            nome: "Conferência de Tecnologia",
            descricao: "Uma conferência sobre as últimas tendências em tecnologia",
            data: "2023-10-01T10:00:00Z",
            local: "São Paulo, SP",
            link: "https://www.exemplo.com/evento",
            capacidadeMaxima: 100
        }],
        meta: {
          totalItems: 50,
          itemCount: 20,
          totalPages: 3,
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
        path: '/events?sort=asdasda',
        method: 'GET',
        errorName: 'BadRequestException',
        message: 'Campo de ordenação sort inválido.'
        },
  },
  })
  @ApiQuery({ name: 'page', type: 'number', required: false, example: 1, description: 'Número da página (padrão: 1)' })
  @ApiQuery({ name: 'limit', type: 'number', required: false, example: 20, description: 'Número de itens por página (padrão: 20)' })
  @ApiQuery({ name: 'sort', type: 'string', required: false, example: '', description: 'Ordenação da lista (ex: nome)' })
  findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('sort') sort?: string,
  ) {
    return this.eventoService.findAllPaginated({ page, limit, sort });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter evento por ID' })
  @ApiOkResponse({ type: Evento })
  findOne(@Param('id') id: string): Promise<Evento> {
    return this.eventoService.findOne(+id);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.Organizador)
  @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
  @ApiOperation({ summary: 'Atualizar evento por ID' })
  @ApiBody({
    schema: { 
      type: 'object',
      properties: {
        nome: { type: 'string', example: 'Evento de Tecnologia' },
        descricao: { type: 'string', example: 'Um evento sobre tecnologia.' },
        data: { type: 'string', format: 'date-time', example: '2023-05-01T10:00:00Z' },
        local: { type: 'string', example: 'São Paulo, SP' },
        capacidadeMaxima: { type: 'number', example: 100 },
        link: { type: 'string', example: 'https://www.exemplo.com/evento' },
      },
      required: ['nome', 'descricao' , 'data', 'capacidadeMaxima'],
    }
  })
  @ApiOkResponse({ type: Evento })
  update(@Param('id') id: string, @Body() dto: UpdateEventoDto, @Request() req): Promise<Evento> {
    return this.eventoService.update(+id, dto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.Organizador)
  @ApiOperation({ summary: 'Remover evento por ID' })
  @ApiNoContentResponse()
  remove(@Param('id') id: string, @Request() req): Promise<void> {
    return this.eventoService.remove(+id, req.user.id);
  }

  @Get(':id/sessions')
  @UseGuards(RolesGuard)
  @Roles(Role.Organizador, Role.Palestrante)
  @ApiOperation({ summary: 'Listar todas as sessões de um evento' })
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
          totalItems: 50,
          itemCount: 20,
          totalPages: 3,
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
        path: '/events/1/sessions?sort=asdasda',
        method: 'GET',
        errorName: 'BadRequestException',
        message: 'Campo de ordenação sort inválido.'
        },
  },
  })
  @ApiQuery({ name: 'page', type: 'number', required: false, example: 1, description: 'Número da página (padrão: 1)' })
  @ApiQuery({ name: 'limit', type: 'number', required: false, example: 20, description: 'Número de sessões por página (padrão: 20)' })
  @ApiQuery({ name: 'sort', type: 'string', required: false, example: '', description: 'Ordenação da lista (ex: titulo)' })
  findSessions(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('sort') sort?: string,
  ) {
    return this.sessaoService.findByEventoPaginated(id, { page, limit, sort });
  }

  @Post(':id/finalize')
  @UseGuards(RolesGuard)
  @Roles(Role.Organizador)
  @ApiOperation({ summary: 'Finalizar um evento por ID' })
  @ApiOkResponse({ 
    schema: {
      example: {
        id: 1,
        nome: "Evento de Tecnologia",
        status: "finalizado",
        message: "Evento finalizado com sucesso"
      }
    }
  })
  @ApiBadRequestResponse({
    description: 'Requisição inválida ao finalizar evento',
    schema: {
        example: {
        statusCode: 400,
        timestamp: '2025-06-29T23:14:10.092Z',
        path: '/events/1/finalize',
        method: 'POST',
        errorName: 'BadRequestException',
        message: 'Possíveis mensagens: [...]',
        possibleMessages: [
            'Você só pode finalizar eventos que você criou',
            'Esse evento já foi finalizado',
        ]
        }
    }
  })
  finalizeEvent(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.eventoService.finalizeEvent(id, req.user.id);
  }

  @Get(':id/participants')
  @UseGuards(RolesGuard)
  @Roles(Role.Organizador)
  @ApiOperation({ summary: 'Listar participantes de um evento' })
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
          totalItems: 15,
          itemCount: 15,
          totalPages: 1,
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
        path: '/events/1/participants?sort=asdasda',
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
    return this.inscrService.findParticipantsByEventPaginated(id, { page, limit, sort });
  }

  @Get(':id/report')
  @UseGuards(RolesGuard)
  @Roles(Role.Organizador)
  @ApiOperation({ summary: 'Gerar relatório de evento por ID' })
  @ApiOkResponse({
    schema: {
      example: {
        message: "Relatório gerado com sucesso"
      }
    }
  })
  generateEventReport(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.eventoService.generateEventReport(id, req.user.id);
  }

  @Get(':id/report/pdf')
  @UseGuards(RolesGuard)
  @Roles(Role.Organizador)
  @ApiOperation({ summary: 'Visualizar relatório de evento em PDF' })
  async viewEventReportPDF(@Param('id', ParseIntPipe) id: number, @Request() req, @Res() res: Response) {
    const pdf = await this.eventoService.generateEventReportPDF(id, req.user.id);
    // Headers para forçar download e definir tamanho
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="relatorio-evento.pdf"',
      'Content-Length': pdf.length.toString()
    });
    res.send(pdf);
  }
}
