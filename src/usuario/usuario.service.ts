import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity';

@Injectable()
export class UsuarioService {
    constructor(
        @InjectRepository(Usuario)
        private readonly usuarioRepo: Repository<Usuario>,
    ) {}

    create(data: Partial<Usuario>): Promise<Usuario> {
        const user = this.usuarioRepo.create(data);
        return this.usuarioRepo.save(user);
    }

    findAll(): Promise<Usuario[]> {
        return this.usuarioRepo.find();
    }

    async findOne(id: number): Promise<Usuario> {
        const user = await this.usuarioRepo.findOne({ where: { id } });
        if (!user) throw new NotFoundException(`Usuario #${id} not found`);
        return user;
    }

    async update(id: number, data: Partial<Usuario>): Promise<Usuario> {
        await this.usuarioRepo.update(id, data);
        return this.findOne(id);
    }

    async remove(id: number): Promise<void> {
        const res = await this.usuarioRepo.delete(id);
        if (res.affected === 0) throw new NotFoundException(`Usuario #${id} not found`);
    }
}
