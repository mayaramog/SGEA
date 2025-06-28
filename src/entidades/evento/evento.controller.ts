import { Controller, Get, Post, Body, Param, Patch, Delete, ParseIntPipe, Put } from '@nestjs/common';
import { EventoService } from './evento.service';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { Evento } from './evento.entity';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiNoContentResponse, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { SessaoService } from '../sessao/sessao.service';
import { InscricaoService } from '../inscricao/inscricao.service';
import { Sessao } from '../sessao/sessao.entity';
import { Usuario } from '../usuario/usuario.entity';

@ApiTags('events')
@Controller('events')
export class EventoController {
  constructor(
    private readonly eventoService: EventoService,
    private readonly sessaoService: SessaoService,
    private readonly inscrService: InscricaoService,
  ) {}

  @Post()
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
  create(@Body() dto: CreateEventoDto): Promise<Evento> {
    return this.eventoService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os eventos' })
  @ApiOkResponse({ type: [Evento] })
  findAll(): Promise<Evento[]> {
    return this.eventoService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter evento por ID' })
  @ApiOkResponse({ type: Evento })
  findOne(@Param('id') id: string): Promise<Evento> {
    return this.eventoService.findOne(+id);
  }

  @Get(':id/sessions')
  @ApiOperation({ summary: 'Listar todas as sessões de um evento' })
  @ApiOkResponse({ type: [Sessao] })
  findSessions(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Sessao[]> {
    return this.sessaoService.findByEvento(id);
  }

  @Get(':id/participants')
  @ApiOperation({ summary: 'Listar participantes de um evento' })
  @ApiOkResponse({ type: [Usuario] })
  findParticipants(@Param('id', ParseIntPipe) id: number): Promise<Usuario[]> {
      return this.inscrService.findParticipantsByEvent(id);
  }

  @Put(':id')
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
  update(@Param('id') id: string, @Body() dto: UpdateEventoDto): Promise<Evento> {
    return this.eventoService.update(+id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover evento por ID' })
  @ApiNoContentResponse()
  remove(@Param('id') id: string): Promise<void> {
    return this.eventoService.remove(+id);
  }
}
