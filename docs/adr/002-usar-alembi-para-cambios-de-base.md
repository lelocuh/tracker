# ADR-002: Usar Alembic para cambios en la base de datos

**Estado:** Aceptada
**Fecha:** 2026-12-12

## Contexto
La base de datos se creaba con `SQLModel.metadata.create_all()` al arrancar la app. Esa función solo crea tablas que no existen; no cambia tablas ya creadas. Por eso, al renombrar la tabla `studysession` a `study_sessions`, quedaron dos tablas en `tracker.db` y tuvimos que borrar la base para arreglarlo. Con datos reales, borrar la base significa perder información.

## Decisión
Usamos Alembic para todos los cambios de estructura de la base. Cada cambio en los modelos se guarda como una migración versionada en la carpeta `migrations/`, y se aplica con `alembic upgrade head`. Quitamos `create_all()` de `main.py`.

## Alternativas
- **Borrar la base y volver a crearla:** descartada. Se pierden todos los datos cada vez que cambia un modelo.
- **Seguir con `create_all()`:** descartada. No modifica tablas existentes, así que los cambios de columnas o nombres no llegan a la base.
- **Escribir el SQL de cada cambio a mano:** descartada. Es más trabajo y es fácil equivocarse; Alembic puede generar la mayor parte a partir de los modelos, aunque conviene revisarla.

## Consecuencias
**Ganamos:** los cambios de la base quedan en Git junto con el código, se pueden aplicar en cualquier máquina y se pueden revertir con `alembic downgrade -1`.

**Nos cuesta:** un paso extra por cada cambio de modelo, y hay que revisar cada migración generada antes de aplicarla. En SQLite, algunos cambios requieren `render_as_batch=True` en `env.py`.

**Reversión:** Git revierte el código y Alembic revierte la base. Los dos deben quedar en la misma versión; si revertimos solo uno, la app puede fallar.