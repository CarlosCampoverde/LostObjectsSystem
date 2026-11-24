import { IsString, IsEmail, IsOptional, IsBoolean, Length, Matches } from 'class-validator';

export class CreatePersonaDto {
  @IsString()
  @Length(2, 100)
  nombres: string;

  @IsString()
  @Length(2, 100)
  apellidos: string;

  @IsString()
  @Length(5, 20)
  identificacion: string;

  @IsOptional()
  @IsString()
  @Matches(/^L\d{8}$/, { message: 'El ID ESPE debe tener el formato L00123456' })
  id_espe?: string;

  @IsEmail({}, { message: 'Debe proporcionar un correo electrónico válido' })
  correo: string;

  @IsOptional()
  @IsString()
  @Length(7, 20)
  telefono?: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}