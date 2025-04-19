import { Controller, Get, Post, Body, Param, Patch, Delete } from '@nestjs/common';
import { EventoService } from './evento.service';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { Evento } from './evento.entity';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiNoContentResponse } from '@nestjs/swagger';

@ApiTags('eventos')
@Controller('eventos')
export class EventoController {
  constructor(private readonly eventoService: EventoService) {}

  @Post()
  @ApiOperation({ summary: 'Criar evento' })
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

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar evento por ID' })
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
