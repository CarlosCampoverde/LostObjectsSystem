import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRolDto } from './dto/create-rol.dto';
import { UpdateRolDto } from './dto/update-rol.dto';
import { Rol } from './entities/rol.entity';

@Injectable()
export class RolService {
  constructor(
    @InjectRepository(Rol)
    private readonly rolRepository: Repository<Rol>,
  ) {}

  async create(dto: CreateRolDto) {
    try {
      return await this.rolRepository.save(this.rolRepository.create(dto));
    } catch (error: unknown) {
      if (this.esErrorDuplicado(error)) {
        throw new BadRequestException('Ya existe un rol con ese nombre');
      }
      throw error;
    }
  }

  findAll() {
    return this.rolRepository.find();
  }

  async findOne(id: string) {
    const rol = await this.rolRepository.findOneBy({ id_rol: id });
    if (!rol) throw new NotFoundException(`Rol con ID ${id} no encontrado`);
    return rol;
  }

  async update(id: string, dto: UpdateRolDto) {
    const rol = await this.findOne(id);
    try {
      return await this.rolRepository.save(Object.assign(rol, dto));
    } catch (error: unknown) {
      if (this.esErrorDuplicado(error)) {
        throw new BadRequestException('Ya existe un rol con ese nombre');
      }
      throw error;
    }
  }

  async remove(id: string) {
    const rol = await this.findOne(id);
    await this.rolRepository.remove(rol);
    return { mensaje: `Rol ${id} eliminado correctamente` };
  }

  private esErrorDuplicado(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: string }).code === '23505'
    );
  }
}