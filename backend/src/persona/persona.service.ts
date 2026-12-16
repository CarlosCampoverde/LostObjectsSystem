import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';
import { Persona } from './entities/persona.entity';

@Injectable()
export class PersonaService {
  constructor(
    @InjectRepository(Persona)
    private readonly personaRepository: Repository<Persona>,
  ) {}

 async create(createPersonaDto: CreatePersonaDto) {
    try {
      const nuevaPersona = this.personaRepository.create(createPersonaDto);
      return await this.personaRepository.save(nuevaPersona);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code?: string }).code === '23505'
      ) {
        throw new BadRequestException('Ya existe una persona con esa identificación, ID ESPE o correo');
      }
      throw error;
    }
  }

  async findAll() {
    return await this.personaRepository.find();
  }

  async findOne(id: string) {
    const persona = await this.personaRepository.findOneBy({ id_persona: id });
    if (!persona) {
      throw new NotFoundException(`Persona con ID ${id} no encontrada`);
    }
    return persona;
  }

  async update(id: string, updatePersonaDto: UpdatePersonaDto) {
    const persona = await this.findOne(id);
    const actualizada = Object.assign(persona, updatePersonaDto);
    return await this.personaRepository.save(actualizada);
  }

  async remove(id: string) {
    const persona = await this.findOne(id);
    await this.personaRepository.remove(persona);
    return { mensaje: `Persona ${id} eliminada correctamente` };
  }

  
}