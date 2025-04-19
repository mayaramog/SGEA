import {
    Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe,
} from '@nestjs/common';
import {
    ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse,
    ApiNoContentResponse, ApiBody, ApiConsumes
} from '@nestjs/swagger';
import { UsuarioService } from './usuario.service';
import { Usuario } from './usuario.entity';
import { UserRole } from './usuarios.enum';
import { Organizador } from './filhos/organizador.entity';
import { Palestrante } from './filhos/palestrante.entity';
import { Participante } from './filhos/participante.entity';

@ApiTags('usuarios')
@Controller('usuarios')
export class UsuarioController {
    constructor(private readonly svc: UsuarioService) {}

    @Post('participante')
    @ApiOperation({ summary: 'Criar participante' })
    @ApiConsumes('application/x-www-form-urlencoded')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                nome: { type: 'string', example: 'Gustavo Cortez' },
                email: { type: 'string', format: 'email', example: 'gustavo@example.com' },
                dataInscricao: { type: 'string', format: 'date-time', example: '2023-05-01T10:00:00Z' },
            },
            required: ['nome', 'email'],
        }
    })
    @ApiCreatedResponse({ type: Participante })
    createParticipante(@Body() dto: Partial<Participante>): Promise<Participante> {
        return this.createUsuario(dto, UserRole.Participante);
    }

    @Post('organizador')
    @ApiOperation({ summary: 'Criar organizador' })
    @ApiConsumes('application/x-www-form-urlencoded')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                nome: { type: 'string', example: 'Maria Silva' },
                email: { type: 'string', format: 'email', example: 'maria@example.com' },
                nivelAcesso: { type: 'string', example: 'admin' },
            },
            required: ['nome', 'email'],
        }
    })
    @ApiCreatedResponse({ type: Organizador })
    createOrganizador(@Body() dto: Partial<Organizador>): Promise<Organizador> {
        return this.createUsuario(dto, UserRole.Organizador);
    }

    @Post('palestrante')
    @ApiOperation({ summary: 'Criar palestrante' })
    @ApiConsumes('application/x-www-form-urlencoded')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                nome: { type: 'string', example: 'João Pereira' },
                email: { type: 'string', format: 'email', example: 'joao@example.com' },
                curriculoLattes: { type: 'string', example: 'http://lattes.cnpq.br/123456789' },
            },
            required: ['nome', 'email'],
        }
    })
    @ApiCreatedResponse({ type: Palestrante })
    createPalestrante(@Body() dto: Partial<Palestrante>): Promise<Palestrante> {
        return this.createUsuario(dto, UserRole.palestrante);
    }

    private createUsuario<T>(dto: Partial<T>, tipo: UserRole): Promise<T> {
        return this.svc.create({ ...dto, type: tipo }) as Promise<T>;
    }    

    @Get()
    @ApiOperation({ summary: 'Listar todos os usuários' })
    @ApiOkResponse({ type: [Usuario] })
    findAll(): Promise<Usuario[]> {
        return this.svc.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obter usuário por ID' })
    @ApiOkResponse({ type: Usuario })
    findOne(@Param('id', ParseIntPipe) id: number): Promise<Usuario> {
        return this.svc.findOne(+id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Atualizar usuário por ID' })
    @ApiOkResponse({ type: Usuario })
    update(
        @Param('id') id: string,
        @Body() dto: Partial<Usuario>,
    ): Promise<Usuario> {
        const data: Partial<Usuario> = { ...dto, type: dto.type };
        return this.svc.update(+id, data);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remover usuário por ID' })
    @ApiNoContentResponse()
    remove(@Param('id') id: string): Promise<void> {
        return this.svc.remove(+id);
    }
}
