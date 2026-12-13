# ADR-001: Guardar fechas en UTC

**Estado:** Aceptada
**Fecha:** 2026-12-12

## Contexto
Al iniciar una sesión, el código guardaba la hora con `datetime.now()`, que no
tiene zona horaria. SQLModel rechazó la fecha con el error
"Datetime values must have timezone information". El servidor puede estar en
otro país, así que una hora sin zona no significa lo mismo en todos lados.

## Decisión
Guardamos todas las fechas en UTC. Solo las convertimos a hora de Bogotá
cuando calculamos el día (por ejemplo, para las estadísticas de hoy) y cuando
las mostramos al usuario.

## Alternativas

**Guardar en hora de Bogotá:** descartada. Si cambia la zona horaria o el horario de verano, habría que corregir los datos existentes a mano, y es fácil equivocarse.

**Guardar la hora con su zona como texto:** descartada. Para ordenar, filtrar o calcular, habría que convertir el texto a fecha cada vez. Además, dos textos con distinta zona pueden representar el mismo momento y compararse como distintos.

**Guardar en UTC (elegida):** una sola referencia para todas las fechas. No hay que convertir al guardar, y ordenar o filtrar funciona de forma directa.

## Consecuencias

**Ganamos:** es más fácil cambiar de servidor o de país. No tendríamos que
corregir fechas a mano, porque todas están en la misma referencia.

**Nos cuesta:** cada vez que calculamos "hoy" o mostramos una hora, tenemos que
convertir a Bogotá. Si alguien se olvida, una sesión del domingo a las 11:42
p. m. en Bogotá aparecería como lunes. Quien mantenga el código tiene que
recordar esta regla.