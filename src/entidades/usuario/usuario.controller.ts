import {
    Controller, Get, Post, Body, Param, Delete, ParseIntPipe,
    Put,UseGuards, Request,
    Query,
} from '@nestjs/common';
import {
    ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse,
    ApiNoContentResponse, ApiBody, ApiConsumes,
    ApiQuery,ApiBearerAuth,
    getSchemaPath,
    ApiBadRequestResponse
} from '@nestjs/swagger';
import { UsuarioService } from './usuario.service';
import { Usuario } from './usuario.entity';
import { BaseUsuarioController } from './base-usuario.controller';
import { JwtAuthGuard } from '../../auth/jwt/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles/roles.guard';
import { Roles } from '../../auth/roles/roles.decorator';
import { Role } from '../../auth/roles/roles.enum';
import { CreateUpdateUsuarioDto } from './dto/create-usuario.dto';

@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('users')
export class UsuarioController {
    constructor(private readonly service: UsuarioService) {}

    @Post()
    @ApiOperation({ summary: 'Criar usuário' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                nome: { type: 'string', example: 'João Pereira' },
                email: { type: 'string', format: 'email', example: 'joao@example.com' },
                senha: { type: 'string', example: 'senha1234' },
                nivelAcesso: { type: 'string', example: 'admin', description: 'Para Organizador (opcional)' },
                dataInscricao: { type: 'string', format: 'date-time', example: '2023-05-01T10:00:00Z', description: 'Para Participante (opcional)' },
                curriculoLattes: { type: 'string', example: 'http://lattes.cnpq.br/123', description: 'Para Palestrante (opcional)' },
            },
            required: ['nome', 'email', 'senha'],
        }
    })
    @ApiCreatedResponse({ type: Usuario })
    @ApiBadRequestResponse({
    description: 'Erro de validação ou e-mail duplicado',
    schema: {
        example: {
        statusCode: 400,
        timestamp: '2025-06-29T23:14:10.092Z',
        path: '/users',
        method: 'POST',
        errorName: 'BadRequestException',
        message: 'Já existe um usuário cadastrado com o e-mail: joao@example.com'
        },
    },
    })
    create(@Body() dto: CreateUpdateUsuarioDto): Promise<Usuario> {
        return this.service.create(dto);
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    @Roles(Role.Organizador)
    @ApiOperation({ summary: 'Listar todos os usuários' })
    @ApiOkResponse({
    schema: {
        example: {
        content: [{
            id: 0,
            dateCreated: "2023-01-01T12:00:00Z",
            lastUpdated: "2023-01-02T12:00:00Z",
            nome: "Gustavo Cortez",
            email: "gustavo@example.com"
        }],
        meta: {
            totalItems: 50,
            itemCount: 20,
            totalPages: 3,
            currentPage: 1
        }
        }
    }
    })
    @ApiBadRequestResponse({
    description: 'Erro de campo não existente',
    schema: {
        example: {
        statusCode: 400,
        timestamp: '2025-06-29T23:14:10.092Z',
        path: '/users?sort=asdasda',
        method: 'GET',
        errorName: 'BadRequestException',
        message: 'Campo de ordenação sort inválido.'
        },
    },
    })
    @ApiQuery({ name: 'page', type: Number, required: false, example: 1, description: 'Número da página (padrão: 1)' })
    @ApiQuery({ name: 'limit', type: Number, required: false, example: 20, description: 'Número de itens por página (padrão: 20)' })
    @ApiQuery({ name: 'sort', type: String, required: false, example: '', description: 'Ordenação da lista (ex: nome)' })
    findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('sort') sort?: string,
    ) {
        return this.service.findAllPaginated({ page, limit, sort });
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id')
    @ApiOperation({ summary: 'Obter usuário por ID' })
    @ApiOkResponse({ type: Usuario })
    findOne(@Param('id', ParseIntPipe) id: number): Promise<Usuario> {
        return this.service.findOne(+id);
    }

    @UseGuards(JwtAuthGuard)
    @Put(':id')
    @ApiOperation({ summary: 'Atualizar usuário por ID' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                nome: { type: 'string', example: 'Gustavo Cortez' },
                email: { type: 'string', format: 'email', example: 'gustavo@example.com' },
                senha: { type: 'string', example: 'novaSenha123' },
                nivelAcesso: { type: 'string', example: 'admin' },
                curriculoLattes: { type: 'string', example: 'http://lattes.cnpq.br/123456789' },
                dataInscricao: { type: 'string', format: 'date-time', example: '2023-05-01T10:00:00Z' },
            },
            required: ['nome', 'email'],
        }
    })
    @ApiOkResponse({ type: Usuario })
    @ApiBadRequestResponse({
    description: 'Erro de validação ou e-mail duplicado',
    schema: {
        example: {
        statusCode: 400,
        timestamp: '2025-06-29T23:14:10.092Z',
        path: '/users/1',
        method: 'PUT',
        errorName: 'BadRequestException',
        message: 'Já existe um usuário cadastrado com o e-mail: joao@example.com'
        },
    },
    })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CreateUpdateUsuarioDto,
    ): Promise<Usuario> {
        return this.service.update(id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    @ApiOperation({ summary: 'Remover usuário por ID' })
    @ApiNoContentResponse()
    remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(+id);
    }
}
