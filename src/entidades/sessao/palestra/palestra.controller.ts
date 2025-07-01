import { Controller, Get, Post, Body, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiBody, ApiConsumes, ApiNoContentResponse, ApiBearerAuth, ApiBadRequestResponse} from '@nestjs/swagger';
import { SessaoService } from '../sessao.service';
import { Palestra } from './palestra.entity';
import { SessaoTipo } from '../sessao.enum';
import { JwtAuthGuard } from '../../../auth/jwt/jwt-auth.guard';
import { RolesGuard } from '../../../auth/roles/roles.guard';
import { Roles } from '../../../auth/roles/roles.decorator';
import { Role } from '../../../auth/roles/roles.enum';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('sessions')
@Controller('events/:id/sessions/lecture')
export class PalestraController {
    constructor(private readonly sessaoService: SessaoService) {}

    @Post()
    @Roles(Role.Organizador)
    @ApiOperation({ summary: 'Criar palestra para um evento específico' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                titulo: { type: 'string', example: 'Patterns em Node' },
                descricao: { type: 'string', example: 'Design patterns aplicados em backend.' },
                duracao: { type: 'number', description: 'Duração da palestra em horas', example: 2 },
                dataHora: { type: 'string', format: 'date-time', example: '2023-05-10T11:00:00Z' },
                palestranteId: { type: 'number' },
                inscricaoAutomatica: { type: 'boolean', example: true, default: true, nullable: false },
            },
            required: ['titulo', 'dataHora', 'inscricaoAutomatica', 'duracao', 'palestranteId'],
        }
    })
    @ApiCreatedResponse({ type: Palestra })
    @ApiBadRequestResponse({
        description: 'O usuário não é um palestrante',
        schema: {
            example: {
            statusCode: 400,
            timestamp: '2025-06-29T23:14:10.092Z',
            path: '/events/1/sessions/lecture',
            method: 'POST',
            errorName: 'BadRequestException',
            message: 'O usuário não é um palestrante'
            },
        },
    })
    create(
        @Param('id', ParseIntPipe) id: number,
        @Request() req,
        @Body()
        dto: Partial<Palestra>,
    ): Promise<Palestra> {
        return this.sessaoService.create({
            ...dto,
            tipo: SessaoTipo.Palestra,
            eventoId: id,
        });
    }
}
