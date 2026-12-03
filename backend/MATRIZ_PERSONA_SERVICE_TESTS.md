# Matriz de pruebas unitarias: PersonaService

| Caso | Método | Escenario | Mocks utilizados | Resultado esperado | Aserciones principales |
|---|---|---|---|---|---|
| C01 | `create` | Se crea una persona con datos válidos | `repo.create` devuelve la persona esperada y `repo.save` resuelve esa persona | Retorna la persona creada | Verifica `create(dto)`, `save(persona)` y que el resultado sea igual a `persona` |
| C02 | `create` | Ya existe una persona con el identificador, ID ESPE o correo | `repo.create` devuelve la persona y `repo.save` rechaza con `{ code: '23505' }` | Lanza `BadRequestException` | Verifica el tipo de excepción, `create(dto)` y `save(persona)` |
| C03 | `findAll` | Existen personas registradas | `repo.find` resuelve un arreglo con una persona | Retorna todas las personas encontradas | Verifica que `find` se ejecute una vez y que el resultado sea igual al arreglo |
| C04 | `findAll` | No existen personas registradas | `repo.find` resuelve `[]` | Retorna un arreglo vacío | Verifica que `find` se ejecute una vez y que el resultado sea `[]` |
| C05 | `findOne` | Existe una persona con el ID solicitado | `repo.findOneBy` resuelve la persona correspondiente | Retorna la persona encontrada | Verifica `findOneBy({ id_persona: id })` y el resultado esperado |
| C06 | `findOne` | El ID solicitado no existe | `repo.findOneBy` resuelve `null` | Lanza `NotFoundException` | Verifica el tipo de excepción y la consulta con el ID solicitado |
| C07 | `update` | Se actualiza una persona existente | `repo.findOneBy` resuelve la persona y `repo.save` resuelve la persona modificada | Retorna la persona actualizada | Verifica la consulta por ID, `save(personaActualizada)` y el resultado actualizado |
| C08 | `update` | Se intenta actualizar una persona inexistente | `repo.findOneBy` resuelve `null` | Lanza `NotFoundException` y no guarda cambios | Verifica la consulta por ID y que `save` no se haya ejecutado |
| C09 | `remove` | Se elimina una persona existente | `repo.findOneBy` resuelve la persona y `repo.remove` resuelve esa persona | Retorna el mensaje de eliminación correcta | Verifica la consulta por ID, `remove(persona)` y el mensaje esperado |
| C10 | `remove` | Se intenta eliminar una persona inexistente | `repo.findOneBy` resuelve `null` | Lanza `NotFoundException` y no elimina | Verifica la consulta por ID y que `remove` no se haya ejecutado |
| C11 | `create` | El guardado falla por un error distinto a una restricción duplicada | `repo.create` devuelve la persona y `repo.save` rechaza con un error ordinario | Propaga el mismo error | Verifica que la promesa rechace con el mismo error y que se invoquen `create(dto)` y `save(persona)` |
