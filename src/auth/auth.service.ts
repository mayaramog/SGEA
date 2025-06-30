import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsuarioService } from '../entidades/usuario/usuario.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from './roles/roles.enum';

@Injectable()
export class AuthService {
    constructor(
        private users: UsuarioService,
        private jwt: JwtService,
    ) {}

    async validateUser(email: string, pass: string) {
        const user = await this.users.findByEmail(email);
        if (user && await bcrypt.compare(pass, user.senha)) {
            const { senha, nivelAcesso, curriculoLattes, dataInscricao, ...rest } = user;
            const roles: Role[] = [];
            if (nivelAcesso)     roles.push(Role.Organizador);
            if (dataInscricao)   roles.push(Role.Participante);
            if (curriculoLattes) roles.push(Role.Palestrante);
            return { ...rest, roles };
        }
        throw new UnauthorizedException();
    }

    login(user: any) {
        const payload = { sub: user.id, email: user.email, roles: user.roles };
        return { access_token: this.jwt.sign(payload) };
    }
}
