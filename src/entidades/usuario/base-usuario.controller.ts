import {
    Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe,
} from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { Usuario } from './usuario.entity';

export class BaseUsuarioController<Service extends UsuarioService> {
    constructor(private readonly svc: Service) {}   
}
