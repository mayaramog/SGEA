import {
    Controller, Get, Post, Body, Param, Delete, ParseIntPipe, HttpCode, UseGuards, Request,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles/roles.guard';
import { Roles } from '../../auth/roles/roles.decorator';
import { Role } from '../../auth/roles/roles.enum';
import {
    ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse,
    ApiNoContentResponse, ApiBody, ApiConsumes,
} from '@nestjs/swagger';
import { InscricaoService } from './inscricao.service';
import { CreateInscricaoDto } from './dto/create-inscricao.dto';
import { Inscricao } from './inscricao.entity';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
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
                eventoId: { type: 'number', description: 'ID do evento para inscrição' },
                sessaoId: { type: 'number', description: 'ID da sessão para inscrição (opcional)' },
            },
            required: ['eventoId'],
        },
    })
    @ApiCreatedResponse({ type: Inscricao })
    create(
        @Request() req,
        @Body('eventoId') eventoId: number,
        @Body('sessaoId') sessaoId?: number,
    ): Promise<Inscricao> {
        return this.inscrService.create({ usuarioId: req.user.id, eventoId, sessaoId });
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

    @Delete(':id')
    @ApiOperation({ summary: 'Cancelar inscrição do participante no evento' })
    @ApiNoContentResponse()
    @HttpCode(204)
    remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return this.inscrService.remove(id);
    }
    
    @Delete(':id/workshops')
    @ApiOperation({ summary: 'Cancelar inscrição do participante em uma sessão opcional' })
    @ApiNoContentResponse()
    @HttpCode(204)
    removeSessao(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return this.inscrService.removeSessao(id);
    }
}
