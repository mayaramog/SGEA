import {
    Controller, Get, Post, Body, Param, Delete, ParseIntPipe,
    Put,
} from '@nestjs/common';
import {
    ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse,
    ApiNoContentResponse, ApiBody, ApiConsumes
} from '@nestjs/swagger';
import { UsuarioService } from './usuario.service';
import { Usuario } from './usuario.entity';
import { BaseUsuarioController } from './base-usuario.controller';

@ApiTags('users')
@Controller('users')
export class UsuarioController extends BaseUsuarioController<UsuarioService> {
    constructor(private readonly service: UsuarioService) {
        super(service)
    }

    @Get()
    @ApiOperation({ summary: 'Listar todos os usuários' })
    @ApiOkResponse({ type: [Usuario] })
    findAll(): Promise<Usuario[]> {
        return this.service.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obter usuário por ID' })
    @ApiOkResponse({ type: Usuario })
    findOne(@Param('id', ParseIntPipe) id: number): Promise<Usuario> {
        return this.service.findOne(+id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Atualizar usuário por ID' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                nome: { type: 'string', example: 'Gustavo Cortez' },
                email: { type: 'string', format: 'email', example: 'gustavo@example.com' },
            },
            required: ['nome', 'email'],
        }
    })
    @ApiOkResponse({ type: Usuario })
    update(
        @Param('id') id: number,
        @Body() dto: Partial<Usuario>,
    ): Promise<Usuario> {
        const data: Partial<Usuario> = { ...dto, type: dto.type };
        return this.service.update(+id, data);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remover usuário por ID' })
    @ApiNoContentResponse()
    remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(+id);
    }
}
