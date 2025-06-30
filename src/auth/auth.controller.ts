import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './local/local-auth.guard';
import { JwtAuthGuard } from './jwt/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiOkResponse, getSchemaPath, ApiBearerAuth } from '@nestjs/swagger';
import { Usuario } from '../entidades/usuario/usuario.entity';

@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('auth')
export class AuthController {
    constructor(private auth: AuthService) {}

    @Post('login')
    @ApiOperation({ summary: 'Autenticar usuário e obter JWT' })
    @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
            email: { type: 'string', format: 'email', example: 'joao@example.com' },
            password: { type: 'string', example: 'senha1234' },
            },
            required: ['email', 'password'],
        },
    })
    @UseGuards(LocalAuthGuard)
    async login(@Request() req) {
        return this.auth.login(req.user);
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Retorna dados do usuário autenticado' })
    @ApiOkResponse({ schema: { $ref: getSchemaPath(Usuario) } })
    me(@Request() req) {
        return req.user;
    }
}
