import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rol } from '../rol/entities/rol.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { AsignarRolDto } from './dto/asignar-rol.dto';
import { UsuarioRol } from './entities/usuario-rol.entity';

@Injectable()
export class UsuarioRolService {
  constructor(
    @InjectRepository(UsuarioRol)
    private readonly usuarioRolRepository: Repository<UsuarioRol>,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(Rol)
    private readonly rolRepository: Repository<Rol>,
  ) {}

  findAll() {
    return this.usuarioRolRepository.find({ relations: { usuario: true, rol: true } });
  }

  async asignar(dto: AsignarRolDto) {
    const usuario = await this.usuarioRepository.findOneBy({ id_usuario: dto.id_usuario });
    if (!usuario) throw new NotFoundException(`Usuario con ID ${dto.id_usuario} no encontrado`);

    const rol = await this.rolRepository.findOneBy({ id_rol: dto.id_rol });
    if (!rol) throw new NotFoundException(`Rol con ID ${dto.id_rol} no encontrado`);

    const existente = await this.usuarioRolRepository.findOne({
      where: { usuario: { id_usuario: dto.id_usuario }, rol: { id_rol: dto.id_rol } },
    });
    if (existente) throw new BadRequestException('El usuario ya tiene asignado ese rol');

    const asignacion = this.usuarioRolRepository.create({ usuario, rol });
    return this.usuarioRolRepository.save(asignacion);
  }

  async revoke(id: string) {
    const asignacion = await this.usuarioRolRepository.findOneBy({ id_usuario_rol: id });
    if (!asignacion) throw new NotFoundException(`Asignación con ID ${id} no encontrada`);
    await this.usuarioRolRepository.remove(asignacion);
    return { mensaje: `Asignación ${id} eliminada correctamente` };
  }
}
