import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Persona } from './entities/persona.entity';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';
import { PersonaService } from './persona.service';

describe('PersonaService', () => {
  let service: PersonaService;

  let repo: {
    create: jest.Mock<(dto: CreatePersonaDto) => Persona>;
    save: jest.Mock<(persona: Persona) => Promise<Persona>>;
    find: jest.Mock<() => Promise<Persona[]>>;
    findOneBy: jest.Mock<(id: { id_persona: string }) => Promise<Persona | null>>;
    remove: jest.Mock<(p: Persona) => Promise<Persona>>;
  };

  const ejemplo = (): Persona => ({
    id_persona: '550e8400-e29b-41d4-a716-446655440000',
    nombres: 'Pedro',
    apellidos: 'Gonzalez',
    identificacion: '1234567890',
    correo: 'pedro.gonzalez@example.com',
    telefono: '1234567890',
    estado: true,
    usuario: undefined,
  });

  beforeEach(async () => {
    repo = {
      create: jest.fn((dto: CreatePersonaDto) => ejemplo()),
      save: jest.fn((persona: Persona) => Promise.resolve(persona)),
      find: jest.fn(() => Promise.resolve([ejemplo()])),
      findOneBy: jest.fn(),
      remove: jest.fn((p: Persona) => Promise.resolve(p)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [PersonaService,
        {
          provide: getRepositoryToken(Persona),
          useValue: repo,
        }],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  it('C01: crea y guarda una persona', async () => {
    // ARRANGE
    const persona = ejemplo();
    const dto: CreatePersonaDto = {
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      identificacion: persona.identificacion,
      correo: persona.correo,
      telefono: persona.telefono,
    };
    repo.create.mockReturnValue(persona);
    repo.save.mockResolvedValue(persona);

    // ACT
    const resultado = await service.create(dto);

    // ASSERT
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(persona);
    expect(resultado).toEqual(persona);
  });

  it('C02: rechaza una persona duplicada', async () => {
    // ARRANGE
    const persona = ejemplo();
    const dto: CreatePersonaDto = {
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      identificacion: persona.identificacion,
      correo: persona.correo,
      telefono: persona.telefono,
    };
    repo.create.mockReturnValue(persona);
    repo.save.mockRejectedValue({ code: '23505' });

    // ACT & ASSERT
    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(persona);
  });

  it('C03: obtiene todas las personas', async () => {
    // ARRANGE
    const personas = [ejemplo()];
    repo.find.mockResolvedValue(personas);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(resultado).toEqual(personas);
  });

  it('C04: obtiene una lista vacia', async () => {
    // ARRANGE
    repo.find.mockResolvedValue([]);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(resultado).toEqual([]);
  });

  it('C05: obtiene una persona existente por ID', async () => {
    // ARRANGE
    const persona = ejemplo();
    repo.findOneBy.mockResolvedValue(persona);

    // ACT
    const resultado = await service.findOne(persona.id_persona);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: persona.id_persona });
    expect(resultado).toEqual(persona);
  });

  it('C06: rechaza un ID que no existe', async () => {
    // ARRANGE
    const id = ejemplo().id_persona;
    repo.findOneBy.mockResolvedValue(null);

    // ACT & ASSERT
    await expect(service.findOne(id))
      .rejects.toThrow(NotFoundException);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: id });
  });

  it('C07: actualiza una persona existente', async () => {
    // ARRANGE
    const persona = ejemplo();
    const dto: UpdatePersonaDto = { nombres: 'Ana', telefono: '0987654321' };
    const personaActualizada = { ...persona, ...dto };
    repo.findOneBy.mockResolvedValue(persona);
    repo.save.mockResolvedValue(personaActualizada);

    // ACT
    const resultado = await service.update(persona.id_persona, dto);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: persona.id_persona });
    expect(repo.save).toHaveBeenCalledWith(personaActualizada);
    expect(resultado).toEqual(personaActualizada);
  });

  it('C08: rechaza actualizar una persona inexistente', async () => {
    // ARRANGE
    const id = ejemplo().id_persona;
    const dto: UpdatePersonaDto = { nombres: 'Ana' };
    repo.findOneBy.mockResolvedValue(null);

    // ACT & ASSERT
    await expect(service.update(id, dto)).rejects.toThrow(NotFoundException);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: id });
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('C09: elimina una persona existente', async () => {
    // ARRANGE
    const persona = ejemplo();
    repo.findOneBy.mockResolvedValue(persona);
    repo.remove.mockResolvedValue(persona);

    // ACT
    const resultado = await service.remove(persona.id_persona);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: persona.id_persona });
    expect(repo.remove).toHaveBeenCalledWith(persona);
    expect(resultado).toEqual({
      mensaje: `Persona ${persona.id_persona} eliminada correctamente`,
    });
  });

  it('C10: rechaza eliminar una persona inexistente', async () => {
    // ARRANGE
    const id = ejemplo().id_persona;
    repo.findOneBy.mockResolvedValue(null);

    // ACT & ASSERT
    await expect(service.remove(id)).rejects.toThrow(NotFoundException);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: id });
    expect(repo.remove).not.toHaveBeenCalled();
  });

  it('C11: propaga errores de guardado distintos a un duplicado', async () => {
    // ARRANGE
    const persona = ejemplo();
    const dto: CreatePersonaDto = {
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      identificacion: persona.identificacion,
      correo: persona.correo,
      telefono: persona.telefono,
    };
    const error = new Error('Error de persistencia');
    repo.create.mockReturnValue(persona);
    repo.save.mockRejectedValue(error);

    // ACT & ASSERT
    await expect(service.create(dto)).rejects.toBe(error);
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(persona);
  });
});
