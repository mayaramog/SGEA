import {
    Controller, Get, Post, Body, Param, Delete, ParseIntPipe, HttpCode,
} from '@nestjs/common';
import {
    ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse,
    ApiNoContentResponse, ApiBody, ApiConsumes,
} from '@nestjs/swagger';
import { InscricaoService } from './inscricao.service';
import { CreateInscricaoDto } from './dto/create-inscricao.dto';
import { Inscricao } from './inscricao.entity';
import { Usuario } from '../usuario/usuario.entity';

@ApiTags('enrollments')
@Controller('enrollments')
export class InscricaoController {
    constructor(private readonly inscrService: InscricaoService) {}

    @Post()
    @ApiOperation({ summary: 'Inscrever participante no evento' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                usuarioId: { type: 'number', description: 'ID do usuário que está se inscrevendo' },
                eventoId: { type: 'number', description: 'ID do evento para inscrição' },
            },
            required: ['usuarioId', 'eventoId'],
        },
    })
    @ApiCreatedResponse({ type: Inscricao })
    create(@Body() dto: CreateInscricaoDto): Promise<Inscricao> {
        return this.inscrService.create(dto);
    }

    @Post(':id/workshops')
    @ApiOperation({ summary: 'Selecionar sessão manual para inscrição' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({ schema: { type: 'object', properties: { sessaoId: { type: 'number', description: 'Id da sessão para inscrição' }}, required: ['sessaoId'] } })
    @ApiCreatedResponse({ type: Inscricao })
    selectSession(
        @Param('id', ParseIntPipe) id: number,
        @Body('sessaoId') sessaoId: number,
    ): Promise<Inscricao> {
        return this.inscrService.selectSession(id, sessaoId);
    }

    @Get('events/:id/participants')
    @ApiOperation({ summary: 'Listar participantes de um evento' })
    @ApiOkResponse({ type: [Usuario] })
    findParticipantsByEvent(@Param('id', ParseIntPipe) id: number): Promise<Usuario[]> {
        return this.inscrService.findParticipantsByEvent(id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Cancelar inscrição do participante no evento' })
    @ApiNoContentResponse()
    @HttpCode(204)
    remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return this.inscrService.remove(id);
    }
}
