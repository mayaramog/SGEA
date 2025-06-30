import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsUrl,
  IsDateString,
} from 'class-validator';

export class CreateUpdateUsuarioDto {
  @ApiProperty({ example: 'João Pereira' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'joao@example.com', format: 'email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'senha 123' })
  @IsOptional()
  @IsString()
  senha?: string;

  @ApiProperty({ example: 'admin', required: false })
  @IsOptional()
  @IsString()
  nivelAcesso?: string;

  @ApiProperty({
    example: 'http://lattes.cnpq.br/123456789',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  curriculoLattes?: string;

  @ApiProperty({
    example: '2023-05-01T10:00:00Z',
    format: 'date-time',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  dataInscricao?: string;

  @ApiProperty({ example: 'senha1234', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  senha?: string;
}
