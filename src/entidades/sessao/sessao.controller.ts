import { Controller, Get, Param, Put, Delete, ParseIntPipe, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiNoContentResponse } from '@nestjs/swagger';
import { SessaoService } from './sessao.service';
import { Sessao } from './sessao.entity';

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

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar sessão por ID' })
  @ApiOkResponse({ type: Sessao })
  update(@Param('id', ParseIntPipe) id: number, @Body() data: Partial<Sessao>): Promise<Sessao> {
    return this.sessaoService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover sessão por ID' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.sessaoService.remove(id);
  }
}
