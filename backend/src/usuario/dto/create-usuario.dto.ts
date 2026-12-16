import { IsBoolean, IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class CreateUsuarioDto {
  @IsUUID()
  id_persona: string;

  @IsString()
  @Length(3, 50)
  username: string;

  @IsString()
  @Length(8, 255)
  password: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}
