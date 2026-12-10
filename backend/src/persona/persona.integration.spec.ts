import { describe, beforeAll, afterAll, beforeEach, it, expect } from '@jest/globals';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Persona } from './entities/persona.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { PersonaService } from './persona.service';
import { CreatePersonaDto } from './dto/create-persona.dto';

describe('PersonaService (Integración con PostgreSQL)', () => {
  let moduleRef: TestingModule;
  let service: PersonaService;
  let personaRepo: Repository<Persona>;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: '127.0.0.1',
          port: 5435,
          username: 'biblioteca_test',
          password: process.env.DB_TEST_PASSWORD,
          database: 'biblioteca_test_db',
          entities: [__dirname + '/../**/*.entity{.ts,.js}'],
          synchronize: true,
          retryAttempts: 1,
        }),
        TypeOrmModule.forFeature([Persona]),
      ],
      providers: [PersonaService],
    }).compile();

    service = moduleRef.get<PersonaService>(PersonaService);
    personaRepo = moduleRef.get<Repository<Persona>>(getRepositoryToken(Persona));
  });

    beforeEach(async () => {
    await personaRepo.createQueryBuilder().delete().execute();
  });

  afterAll(async () => {
    if (moduleRef) {
      await moduleRef.close();
    }
  });

  const dtoBase = (): CreatePersonaDto => ({
    nombres: 'Carlos',
    apellidos: 'Mendoza',
    identificacion: '1712345678',
    correo: 'carlos.mendoza@example.com',
    telefono: '0991234567',
  });

  it('persiste y recupera una persona en PostgreSQL', async () => {
    const creada = await service.create(dtoBase());

    expect(creada.id_persona).toBeDefined();
    expect(creada.nombres).toBe('Carlos');

    const encontrada = await service.findOne(creada.id_persona);
    expect(encontrada.identificacion).toBe('1712345678');
    expect(encontrada.correo).toBe('carlos.mendoza@example.com');
  });

  it('lanza BadRequestException ante restricción UNIQUE duplicada en PostgreSQL', async () => {
    await service.create(dtoBase());

    await expect(service.create(dtoBase())).rejects.toThrow(BadRequestException);
  });

  it('actualiza y elimina registros reales en PostgreSQL', async () => {
    const creada = await service.create(dtoBase());

    const actualizada = await service.update(creada.id_persona, {
      nombres: 'Carlos Andrés',
      telefono: '0987654321',
    });
    expect(actualizada.nombres).toBe('Carlos Andrés');
    expect(actualizada.telefono).toBe('0987654321');

    const eliminado = await service.remove(creada.id_persona);
    expect(eliminado.mensaje).toContain(creada.id_persona);

    await expect(service.findOne(creada.id_persona)).rejects.toThrow(NotFoundException);
  });
});