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
    ApiConflictResponse,
    ApiBadRequestResponse,
} from '@nestjs/swagger';
import { InscricaoService } from './inscricao.service';
import { CreateInscricaoDto } from './dto/create-inscricao.dto';
import { Inscricao } from './inscricao.entity';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.Participante)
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
    @ApiConflictResponse({
    description: 'Conflito ao tentar realizar a inscrição',
    schema: {
        example: {
        statusCode: 409,
        timestamp: '2025-06-29T23:14:10.092Z',
        path: '/enrollments',
        method: 'POST',
        errorName: 'ConflictException',
        message: 'Possíveis mensagens: [...]',
        possibleMessages: [
            'Usuário já inscrito neste evento',
            'Não há vagas disponíveis no evento',
            'Você não pode ser inscrito na sessão automática "${s.titulo}" pois ela já atingiu a capacidade máxima.'
        ]
        },
    },
    })
    create(@Body() dto: CreateInscricaoDto, @Request() req): Promise<Inscricao> {
        return this.inscrService.create(dto, req.user);
    }

    @Post(':id/workshops')
    @ApiOperation({ summary: 'Selecionar sessão manual para inscrição' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({ schema: { type: 'object', properties: { sessaoId: { type: 'number', description: 'Id da sessão para inscrição' }}, required: ['sessaoId'] } })
    @ApiCreatedResponse({ type: Inscricao })
    @ApiConflictResponse({
    description: 'Conflito ao tentar inscrever o usuário na sessão',
    schema: {
        example: {
        statusCode: 409,
        timestamp: '2025-06-29T23:14:10.092Z',
        path: '/enrollments/1/workshops',
        method: 'POST',
        errorName: 'ConflictException',
        message: 'Possíveis mensagens: [...]', 
        possibleMessages: [
            'Não há vagas na sessão',
            'Já inscrito nesta sessão'
        ]
        }
    }
    })
    selectSession(
        @Param('id', ParseIntPipe) id: number,
        @Body('sessaoId') sessaoId: number,
        @Request() req,
    ): Promise<Inscricao> {
        return this.inscrService.selectSession(id, sessaoId, req.user);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Cancelar inscrição do participante no evento' })
    @ApiNoContentResponse()
    @ApiBadRequestResponse({
    description: 'Inscrição selecionada é uma sessão de evento',
    schema: {
        example: {
        statusCode: 400,
        timestamp: '2025-06-29T23:14:10.092Z',
        path: '/enrollments/1',
        method: 'DELETE',
        errorName: 'BadRequestException',
        message: 'Inscrição selecionada é uma sessão de evento'
        },
    },
    })
    @HttpCode(204)
    remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return this.inscrService.remove(id);
    }
    
    @Delete(':id/workshops')
    @ApiOperation({ summary: 'Cancelar inscrição do participante em uma sessão opcional' })
    @ApiNoContentResponse()
    @ApiBadRequestResponse({
    description: 'Requisição inválida ao remover inscrição de sessão',
    schema: {
        example: {
        statusCode: 400,
        timestamp: '2025-06-29T23:14:10.092Z',
        path: '/enrollments/1/workshops',
        method: 'DELETE',
        errorName: 'BadRequestException',
        message: 'Possíveis mensagens: [...]',
        possibleMessages: [
            'Inscrição selecionada é obrigatória',
            'Inscrição selecionada é de um evento'
        ]
        }
    }
    })
    @HttpCode(204)
    removeSessao(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return this.inscrService.removeSessao(id);
    }
}
