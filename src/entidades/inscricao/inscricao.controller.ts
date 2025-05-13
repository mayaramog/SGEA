import { Controller, Get, Post, Body, Param, Patch, Delete, ParseIntPipe, Put } from '@nestjs/common';
import { InscricaoService } from './inscricao.service';
import { CreateInscricaoDto } from './dto/create-inscricao.dto';
import { UpdateInscricaoDto } from './dto/update-inscricao.dto';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiNoContentResponse, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { Inscricao } from './inscricao.entity';

@ApiTags('enrollments')
@Controller('enrollments')
export class InscricaoController {
    constructor(private readonly inscricaoService: InscricaoService) {}

    @Post()
    @ApiOperation({ summary: 'Criar inscrição' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                usuarioId: { type: 'number', example: 1 },
                eventoId: { type: 'number', example: 1 },
                sessaoId: { type: 'number', example: 1 },
            },
            required: ['usuarioId', 'eventoId', 'sessaoId'],
        }
    })
    @ApiCreatedResponse({ type: Inscricao })
    create(@Body() dto: CreateInscricaoDto) {
        return this.inscricaoService.create(dto);
    }

    @Get()
    @ApiOperation({ summary: 'Listar todas as inscrições' })
    @ApiOkResponse({ type: [Inscricao] })
    findAll() {
        return this.inscricaoService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obter inscrição por ID' })
    @ApiOkResponse({ type: Inscricao })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.inscricaoService.findOne(id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remover inscrição por ID' })
    @ApiNoContentResponse()
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.inscricaoService.remove(id);
    }
}
