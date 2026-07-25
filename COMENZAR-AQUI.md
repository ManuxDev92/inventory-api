# Semana 1 — Cómo arrancar

## 1. Llevar el proyecto a tu máquina y a GitHub

```bash
# Copia esta carpeta a donde guardes tus proyectos, entra en ella y:
git init
git add .
git commit -m "chore: scaffold inicial con arquitectura en capas, tests y Docker"
git branch -M main

# Crea el repo VACÍO en github.com/new con el nombre: inventory-api
git remote add origin https://github.com/ManuxDev92/inventory-api.git
git push -u origin main
```

Al hacer push, GitHub Actions corre solo. Ve a la pestaña **Actions** y espera el check verde.

## 2. Verificar que todo funciona en local

```bash
npm install
npm test          # deben pasar 20 tests
npm run typecheck # sin errores
```

Con Docker (necesitas Docker Desktop corriendo):

```bash
docker compose up --build
curl http://localhost:3000/health
```

## 3. Qué ya está hecho (no lo rehagas)

- Arquitectura en capas con inversión de dependencias
- TypeScript estricto (`noUncheckedIndexedAccess` incluido)
- Validación de entorno con Zod que falla al arrancar
- Errores de dominio + middleware que los traduce a HTTP
- 20 tests (unitarios + integración) con 84% de cobertura
- Dockerfile multi-stage con usuario no-root y healthcheck
- docker-compose con Postgres y Adminer
- GitHub Actions: typecheck + tests + build de imagen

## 4. Tu trabajo de esta semana

Ese scaffold cubre **productos**. Te faltan las **órdenes**, y ahí está el aprendizaje real:
la transacción. Una orden debe descontar stock de varios productos **y** crearse, todo o nada.

**Lunes-Miércoles (1 h/día) — Órdenes**
1. `src/domain/order.ts` — interfaces `Order`, `OrderItem`, `OrderRepository`
2. `src/services/order.service.ts` — método `create(items)` que:
   - valide que todos los productos existan
   - valide que todos tengan stock suficiente **antes** de descontar nada
   - calcule el total
   - lance `InsufficientStockError` si alguno falla
3. `src/repositories/order.prisma.repository.ts` — usa `prisma.$transaction()` para que
   crear la orden y descontar el stock ocurra atómicamente

**Jueves (1 h) — Tests**
Copia el patrón de `tests/unit/product.service.test.ts`. Casos obligatorios:
- orden con múltiples productos, camino feliz
- un producto sin stock suficiente → falla toda la orden y **ningún** stock se modifica
- producto inexistente → `NotFoundError`
- lista de items vacía → `ValidationError`

**Viernes (1 h) — Cierre**
- `npm run test:cov` y verifica que sigues sobre 70%
- Actualiza el README con los endpoints nuevos
- Commit y push. Check verde en Actions.

## 5. Reglas que no debes romper

1. **El service nunca importa Express.** Si necesitas `req` dentro de un service, la lógica está en el lugar equivocado.
2. **Un test por cada regla de negocio.** Si escribes un `if` con una regla, escribe el test que lo cubre.
3. **Commit diario.** Aunque sea pequeño. Tu gráfico de GitHub es parte de tu CV.
4. **No agregues librerías nuevas esta semana.** Todo lo que necesitas ya está instalado.

## 6. Cuando te trabes

Antes de buscar en Google, escribe en un comentario qué esperabas que pasara y qué pasó.
La mitad de las veces el bug aparece solo al escribirlo. La otra mitad, ya tienes la pregunta bien formulada.

---
**Meta de la semana 5:** repo público, CI verde, demo desplegada en Render, README con diagrama.
Ese es el momento en que dejas de ser "el que dice que sabe backend".
