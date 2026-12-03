import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Persona } from '../persona/entities/persona.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { Usuario } from './entities/usuario.entity';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(Persona)
    private readonly personaRepository: Repository<Persona>,
  ) {}

  async create(dto: CreateUsuarioDto) {
    const persona = await this.personaRepository.findOneBy({ id_persona: dto.id_persona });
    if (!persona) throw new NotFoundException(`Persona con ID ${dto.id_persona} no encontrada`);

    const existente = await this.usuarioRepository.findOne({
      where: { persona: { id_persona: dto.id_persona } },
    });
    if (existente) throw new BadRequestException('La persona ya tiene una cuenta de usuario');

    try {
      const password_hash = await bcrypt.hash(dto.password, 12);
      const usuario = this.usuarioRepository.create({
        username: dto.username,
        password_hash,
        estado: dto.estado,
        persona,
      });
      const guardado = await this.usuarioRepository.save(usuario);
      return this.sinPassword(guardado);
    } catch (error: unknown) {
      if (this.esErrorDuplicado(error)) {
        throw new BadRequestException('El nombre de usuario ya existe');
      }
      throw error;
    }
  }

  async findAll() {
    const usuarios = await this.usuarioRepository.find({ relations: { persona: true } });
    return usuarios.map((usuario) => this.sinPassword(usuario));
  }

  async findOne(id: string) {
    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario: id },
      relations: { persona: true },
    });
    if (!usuario) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    return this.sinPassword(usuario);
  }

  async update(id: string, dto: UpdateUsuarioDto) {
    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario: id },
      relations: { persona: true },
    });
    if (!usuario) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);

    try {
      if (dto.username !== undefined) usuario.username = dto.username;
      if (dto.estado !== undefined) usuario.estado = dto.estado;
      if (dto.password !== undefined) {
        usuario.password_hash = await bcrypt.hash(dto.password, 12);
      }
      const guardado = await this.usuarioRepository.save(usuario);
      return this.sinPassword(guardado);
    } catch (error: unknown) {
      if (this.esErrorDuplicado(error)) {
        throw new BadRequestException('El nombre de usuario ya existe');
      }
      throw error;
    }
  }

  async remove(id: string) {
    const usuario = await this.usuarioRepository.findOneBy({ id_usuario: id });
    if (!usuario) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    await this.usuarioRepository.remove(usuario);
    return { mensaje: `Usuario ${id} eliminado correctamente` };
  }

  private sinPassword(usuario: Usuario) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password_hash, ...publico } = usuario;
    return publico;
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