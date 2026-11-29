import { IsBoolean, IsOptional, IsString, Length } from 'class-validator';

export class CreateRolDto {
  @IsString()
  @Length(2, 50)
  nombre: string;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}
