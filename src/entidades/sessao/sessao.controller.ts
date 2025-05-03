import {
  Controller, Get, Post, Put, Delete, Param, Body, ParseIntPipe,
} from '@nestjs/common';
import { SessaoService } from './sessao.service';
import { Sessao } from './sessao.entity';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiNoContentResponse, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { Minicurso } from './filhos/minicurso.entity';
import { Palestra } from './filhos/palestra.entity';
import { SessaoTipo } from './sessao.enum';

@ApiTags('sessions')
@Controller('sessions')
export class SessaoController {
  constructor(private readonly sessaoService: SessaoService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas as sessões' })
  @ApiOkResponse({ type: [Sessao] })
  findAll(): Promise<Sessao[]> {
    return this.sessaoService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter sessão por ID' })
  @ApiOkResponse({ type: Sessao })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Sessao> {
    return this.sessaoService.findOne(id);
  }

  @Post('minicurso')
  @ApiOperation({ summary: 'Criar minicurso' })
  @ApiConsumes('application/x-www-form-urlencoded')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        titulo: { type: 'string', example: 'Introdução ao TS' },
        descricao: { type: 'string', example: 'Breve overview do TypeScript.' },
        duracao : { type: 'number', example: 120 },
        dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T09:00:00Z' },
        capacidadeMaxima: { type: 'number', example: 30 },
        eventoId: { type: 'number', example: 1 },
      },
      required: ['titulo', 'dataHora', 'capacidadeMaxima', 'eventoId'],
    }
  })
  @ApiCreatedResponse({ type: Minicurso })
  createMinicurso(@Body() dto: Partial<Minicurso> & { eventoId: number }): Promise<Minicurso> {
    return this.createSessao(dto, SessaoTipo.Minicurso);
  }

  @Post('palestra')
  @ApiOperation({ summary: 'Criar palestra' })
  @ApiConsumes('application/x-www-form-urlencoded')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        titulo: { type: 'string', example: 'Patterns em Node' },
        descricao: { type: 'string', example: 'Design patterns aplicados em backend.' },
        duracao : { type: 'number', example: 120 },
        dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T11:00:00Z' },
        eventoId: { type: 'number', example: 1 },
      },
      required: ['titulo', 'dataHora', 'eventoId'],
    }
  })
  @ApiCreatedResponse({ type: Palestra })
  createPalestra(@Body() dto: Partial<Palestra> & { eventoId: number }): Promise<Palestra> {
    return this.createSessao(dto, SessaoTipo.Palestra);
  }

  private createSessao<T extends Sessao & { eventoId: number }>(dto: Partial<T>, tipo: SessaoTipo): Promise<T> {
    if (!dto.eventoId) {
      throw new Error('eventoId is required');
    }
    return this.sessaoService.create({ ...dto, tipo: tipo, eventoId: dto.eventoId }) as Promise<T>;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar sessão por ID' })
  @ApiOkResponse({ type: Sessao })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: Partial<Sessao>,
  ): Promise<Sessao> {
    return this.sessaoService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover sessão por ID' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.sessaoService.remove(id);
  }
}
