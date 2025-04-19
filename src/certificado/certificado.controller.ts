import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { CertificadoService } from './certificado.service';
import { CreateCertificadoDto } from './dto/create-certificado.dto';
import { UpdateCertificadoDto } from './dto/update-certificado.dto';
import { Certificado } from './certificado.entity';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiNoContentResponse } from '@nestjs/swagger';

@ApiTags('certificados')
@Controller('certificados')
export class CertificadoController {
    constructor(private readonly service: CertificadoService) {}

    @Post()
    @ApiOperation({ summary: 'Criar um certificado' })
    @ApiCreatedResponse({ type: Certificado })
    create(@Body() dto: CreateCertificadoDto): Promise<Certificado> {
        return this.service.create(dto);
    }

    @Get()
    @ApiOperation({ summary: 'Listar todos os certificados' })
    @ApiOkResponse({ type: [Certificado] })
    findAll(): Promise<Certificado[]> {
        return this.service.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obter certificado por ID' })
    @ApiOkResponse({ type: Certificado })
    findOne(@Param('id') id: string): Promise<Certificado> {
        return this.service.findOne(+id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Atualizar certificado por ID' })
    @ApiOkResponse({ type: Certificado })
    update(
        @Param('id') id: string,
        @Body() dto: UpdateCertificadoDto,
    ): Promise<Certificado> {
        return this.service.update(+id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remover certificado por ID' })
    @ApiNoContentResponse()
    remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(+id);
    }
}
