import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { UsuarioModule } from '../entidades/usuario/usuario.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { LocalStrategy } from './local/local.strategy';
import { JwtStrategy } from './jwt/jwt.strategy';
import { RolesGuard } from './roles/roles.guard';

@Module({
    imports: [
        UsuarioModule,
        PassportModule,
        JwtModule.registerAsync({
        inject: [ConfigService],
        useFactory: (cfg: ConfigService) => ({
            secret: cfg.get<string>('JWT_SECRET'),
            signOptions: { expiresIn: '2h' },
        }),
        }),
    ],
    providers: [AuthService, LocalStrategy, JwtStrategy, RolesGuard],
    controllers: [AuthController],
    exports: [AuthService],
})
export class AuthModule {}
