import { Controller, Get, Param, Put, Delete, ParseIntPipe, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiNoContentResponse, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { SessaoService } from './sessao.service';
import { InscricaoService } from '../inscricao/inscricao.service'; // novo
import { Sessao } from './sessao.entity';
import { Usuario } from '../usuario/usuario.entity'; // para retorno

@ApiTags('sessions')
@Controller('sessions')
export class SessaoController {
  constructor(
    private readonly sessaoService: SessaoService,
    private readonly inscrService: InscricaoService, // novo
  ) {}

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

  @Put(':id')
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
          eventoId: { type: 'number', example: 1 },
      },
      required: ['titulo', 'dataHora', 'eventoId'],
      }
  })
  @ApiOkResponse({type: Sessao})
  update(@Param('id', ParseIntPipe) id: number, @Body() data: Partial<Sessao>): Promise<Sessao> {
    return this.sessaoService.update(id, data);
  }
  
  @Delete(':id')
  @ApiOperation({ summary: 'Remover sessão por ID' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.sessaoService.remove(id);
  }

  @Get(':id/participants')
  @ApiOperation({ summary: 'Listar participantes de uma sessão' })
  @ApiOkResponse({ type: [Usuario] })
  findParticipants(@Param('id', ParseIntPipe) id: number): Promise<Usuario[]> {
    return this.inscrService.findParticipantsBySession(id);
  }
}
