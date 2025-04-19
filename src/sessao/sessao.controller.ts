import {
  Controller, Get, Post, Put, Delete, Param, Body, ParseIntPipe,
} from '@nestjs/common';
import { SessaoService } from './sessao.service';
import { Sessao } from './sessao.entity';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiNoContentResponse, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { Minicurso } from './filhos/minicurso.entity';
import { Palestra } from './filhos/palestra.entity';

@ApiTags('sessoes')
@Controller('sessoes')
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
        dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T09:00:00Z' },
        capacidadeMaxima: { type: 'number', example: 30 },
      },
      required: ['titulo', 'dataHora', 'capacidadeMaxima'],
    }
  })
  @ApiCreatedResponse({ type: Minicurso })
  createMinicurso(@Body() dto: Partial<Minicurso>): Promise<Minicurso> {
    return this.createSessao(dto, 'minicurso');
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
        dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T11:00:00Z' },
      },
      required: ['titulo', 'dataHora'],
    }
  })
  @ApiCreatedResponse({ type: Palestra })
  createPalestra(@Body() dto: Partial<Palestra>): Promise<Palestra> {
    return this.createSessao(dto, 'palestra');
  }

  private createSessao<T>(dto: Partial<T>, tipo: string): Promise<T> {
    return this.sessaoService.create({ ...dto, tipo: tipo }) as Promise<T>;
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
