# Reporte de pruebas de PersonaService

Fecha de ejecución: 2026-12-01  
Entorno de pruebas: Node.js 24 mediante `npx --yes node@24`, Jest del backend.

## 4. Comparación de cobertura

La línea base ejecuta únicamente los casos C01 y C06, que representan los dos casos de la implementación inicial. La cobertura final ejecuta los diez casos C01–C10. En ambas mediciones se instrumentó `src/persona/persona.service.ts`.

| Métrica | Inicial: C01 y C06 | Final: C01–C10 | Cambio |
|---|---:|---:|---:|
| Sentencias | 56% | 96% | +40 puntos porcentuales |
| Ramas | 50% | 75% | +25 puntos porcentuales |
| Funciones | 50% | 100% | +50 puntos porcentuales |
| Líneas | 52.17% | 95.65% | +43.48 puntos porcentuales |

### Interpretación

- Con solo C01 y C06, la cobertura representa la creación exitosa y el rechazo de una búsqueda por ID inexistente; quedan sin cubrir la mayoría de los caminos del servicio.
- Los diez casos ejercitan creación y duplicados, búsqueda, actualización, eliminación y sus errores principales. Todas las funciones quedan cubiertas.
- La línea no cubierta es el relanzamiento de errores no reconocidos en `create` (`throw error`). La cobertura de ramas queda en 75%, por lo que no se han probado todas las rutas condicionales.
- La línea base es una medición de los casos C01 y C06 sobre la versión actual del servicio, no una recuperación de un reporte histórico previo.

### Evidencia de ejecución

Línea base:

```powershell
npx --yes node@24 --experimental-vm-modules .\node_modules\jest\bin\jest.js --runInBand .\src\persona\persona.service.spec.ts --coverage --coverageReporters=text --collectCoverageFrom=src/persona/persona.service.ts --coverageDirectory=coverage/persona-inicial --testNamePattern='01 crea un guardar persona|06 rechaza un id que no existe'
```

Resultado: 2 pruebas aprobadas, 8 omitidas; sentencias 56%, ramas 50%, funciones 50%, líneas 52.17%.

Cobertura final:

```powershell
npx --yes node@24 --experimental-vm-modules .\node_modules\jest\bin\jest.js --runInBand .\src\persona\persona.service.spec.ts --coverage --coverageReporters=text --collectCoverageFrom=src/persona/persona.service.ts --coverageDirectory=coverage/persona-final
```

Resultado: 10 pruebas aprobadas; sentencias 96%, ramas 75%, funciones 100%, líneas 95.65%.

## 5. Detección de regresiones controladas

Se introdujo una mutación temporal a la vez en `persona.service.ts`, se ejecutó el caso asociado y se restauró el código original antes de continuar. Las mutaciones no forman parte del código final.

| Mutación temporal | Prueba que detectó la regresión | Evidencia del fallo | Causa |
|---|---|---|---|
| `create` retorna la entidad creada sin llamar a `repository.save` | C01, `01 crea un guardar persona` | Jest reportó `repo.save` con 0 llamadas; 1 fallida, 9 omitidas | El servicio deja de persistir la persona, incumpliendo la interacción esperada con el repositorio |
| `findOne` retorna `null` sin lanzar `NotFoundException` | C06, `06 rechaza un id que no existe` | Jest reportó que la promesa resolvió `null` en vez de rechazarse; 1 fallida, 9 omitidas | El servicio ya no comunica que el ID solicitado no existe |
| `remove` retorna el mensaje de éxito sin llamar a `repository.remove` | C09, `09 elimina una persona existente` | Jest reportó `repo.remove` con 0 llamadas; 1 fallida, 9 omitidas | La respuesta indica éxito, pero la entidad nunca se elimina |

Después de restaurar las tres líneas originales, se volvió a ejecutar la suite: **1 suite aprobada, 10 pruebas aprobadas, 0 fallidas**. `npx tsc --noEmit` también terminó correctamente.

## 6. Registro de uso del asistente de código

Los prompts siguientes corresponden a solicitudes realizadas durante esta sesión. Las respuestas se resumen para registrar las decisiones y resultados, no se presentan como transcripciones literales.

| Prompt | Respuesta obtenida |
|---|---|
| “Por que tengo errores aqui? en persona.service.spec.ts” | Se detectaron imports faltantes y se comparó el spec con el servicio. La primera ejecución también reveló que Jest no cargaba `@nestjs/testing` con Node 22.21. |
| “Puedes revisar nuevamente, tengo un par de errores mas” | Se corrigió el tipo del mock `findOneBy` para permitir `null`, se añadió `NotFoundException` y se eliminó una segunda llamada que volvía a invocar el método que debía rechazar. |
| “Debo realizar esto: … diez casos de prueba … evidencia Jest … matriz C01–C10” | Se implementaron diez casos AAA con repositorio simulado; la suite pasó y se generó la matriz de escenarios. |
| “como ejecuto las pruebas con jest” | Se proporcionó el comando de Jest para ejecutar el spec con Node 24, necesario por la incompatibilidad ESM observada con Node 22.21. |
| “Ok para termianr debo realizar: … cobertura … tres defectos controlados … registro del uso de Codex … commit” | Se midió cobertura con C01/C06 y C01–C10, se detectaron tres mutaciones temporales y se restauró el servicio. Este reporte documenta la evidencia y el uso del asistente. |

### Decisiones técnicas justificadas

1. **Mock del repositorio mediante `getRepositoryToken(Persona)`:** mantiene las pruebas unitarias aisladas de PostgreSQL, evita escrituras reales y permite verificar interacciones concretas (`create`, `save`, `find`, `findOneBy`, `remove`).
2. **El tipo de `findOneBy` incluye `null`:** refleja el contrato de búsqueda cuando no hay coincidencia y permite configurar el caso C06 sin forzar tipos. Se verificó con `npx tsc --noEmit`.
3. **Ejecución con Node 24:** el comando del proyecto con Node 22.21 falló al cargar el paquete ESM `@nestjs/testing`. La ejecución con `npx --yes node@24` permitió correr Jest sin alterar dependencias ni configuración del proyecto.
4. **Pruebas negativas para `update` y `remove`:** además de verificar `NotFoundException`, comprueban que no se invoque `save` o `remove` si no existe la persona, evitando efectos secundarios inválidos.

## 7. Evidencia del commit

El hash y el asunto del commit que contiene este reporte se registran en la respuesta de entrega y se pueden verificar con `git log -1 --oneline`.
