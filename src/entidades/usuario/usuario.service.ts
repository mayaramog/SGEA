import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity';
import * as bcrypt from 'bcrypt';
import { Role } from '../../auth/roles/roles.enum';

@Injectable()
export class UsuarioService {
    constructor(
        @InjectRepository(Usuario)
        private readonly usuarioRepo: Repository<Usuario>,
    ) {}

    async findByEmail(email: string): Promise<Usuario | null> {
        return this.usuarioRepo.findOne({ where: { email } });
    }

    async create(data: Partial<Usuario>): Promise<Usuario> {
        const existing = await this.usuarioRepo.findOne({ where: { email: data.email } });

        if (existing) {
            throw new BadRequestException(`Já existe um usuário cadastrado com o e-mail: ${data.email}`);
        }

        const hash = await bcrypt.hash(data.senha, 10);
        const user = this.usuarioRepo.create({ ...data, senha: hash });
        return this.usuarioRepo.save(user);
    }

    async findAllPaginated({
        page = 1,
        limit = 20,
        sort,
    }: { page?: number; limit?: number; sort?: string }) {
        const skip = (page - 1) * limit;

        if (sort) {
        const validColumns = this.usuarioRepo.metadata.columns.map(col => col.propertyName);
        if (!validColumns.includes(sort)) {
            throw new BadRequestException(`Campo de ordenação '${sort}' inválido.`);
        }
        }

        const [content, total] = await this.usuarioRepo.findAndCount({
        take: limit,
        skip,
        order: sort ? { [sort]: 'ASC' } : {},
        });

        const totalPages = Math.ceil(total / limit);

        return {
        content,
        meta: {
            totalItems: total,
            itemCount: content.length,
            totalPages,
            currentPage: Number(page),
        },
        };
    }

    async findOne(id: number): Promise<Usuario> {
        const user = await this.usuarioRepo.findOne({ where: { id } });
        if (!user) throw new NotFoundException(`Usuario #${id} not found`);
        return user;
    }

    async update(id: number, data: Partial<Usuario>): Promise<Usuario> {
        const existing = await this.usuarioRepo.findOne({ where: { email: data.email } });

        if (existing && existing.id != id) {
            throw new BadRequestException(`Já existe um usuário cadastrado com o e-mail: ${data.email}`);
        }
        const updateData: any = { ...data };
        if (data.senha) {
            updateData.senha = await bcrypt.hash(data.senha, 10);
        }
        await this.usuarioRepo.update(id, updateData);
        return this.findOne(id);
    }

    async remove(id: number): Promise<void> {
        const res = await this.usuarioRepo.delete(id);
        if (res.affected === 0) throw new NotFoundException(`Usuario #${id} not found`);
    }
}
