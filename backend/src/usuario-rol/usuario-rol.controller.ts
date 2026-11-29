import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { AsignarRolDto } from './dto/asignar-rol.dto';
import { UsuarioRolService } from './usuario-rol.service';

@Controller('usuario-rol')
export class UsuarioRolController {
  constructor(private readonly usuarioRolService: UsuarioRolService) {}

  @Post()
  asignar(@Body() dto: AsignarRolDto) {
    return this.usuarioRolService.asignar(dto);
  }

  @Get()
  findAll() {
    return this.usuarioRolService.findAll();
  }

  @Delete(':id')
  revoke(@Param('id', ParseUUIDPipe) id: string) {
    return this.usuarioRolService.revoke(id);
  }
}
