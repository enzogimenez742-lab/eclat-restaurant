# ÉCLAT · Plataforma gastronómica

Sitio web y sistema de gestión para **ÉCLAT**, un restaurante ficticio de alta cocina contemporánea.
Incluye carta digital, reservas online con validación de disponibilidad y un panel administrativo con reportes.

> **Nota:** ÉCLAT es un restaurante ficticio creado para demostrar el proyecto. Todos los datos, precios, opiniones y direcciones son de demostración.

---

## Funcionalidades

| Área | Qué incluye |
|---|---|
| **Inicio** | Hero a pantalla completa, presentación, platos destacados, historia y filosofía, opiniones de clientes, CTA de reserva y mapa. |
| **Menú digital** | Categorías con contador, búsqueda instantánea (ignora mayúsculas y acentos), filtros por preferencias alimentarias, exclusión de alérgenos y modal de detalle con ingredientes. |
| **Reservas** | Calendario interactivo, selección de horario según disponibilidad real, cantidad de personas, formulario con validaciones, confirmación con código, descarga `.ics` para el calendario, modificación y cancelación. |
| **Prevención de duplicados** | Bloquea una segunda reserva con el mismo correo en el mismo turno, tanto al crear como al modificar. |
| **Panel administrativo** | Dashboard con estadísticas, gestión de reservas (cancelar y reconfirmar), menú y precios (alta, edición, pausa, eliminación), horarios por día con capacidad, fechas bloqueadas, base de clientes y reporte de ocupación exportable a CSV. |
| **Experiencia** | Modo claro y oscuro (persistente), botón flotante de WhatsApp, newsletter con validación, mapa de ubicación, notificaciones tipo toast, SEO con metadatos por página y datos estructurados `Restaurant`. |

---

## Stack técnico

- **React 18** y **TypeScript** (modo estricto)
- **Vite** como herramienta de desarrollo y build
- **Tailwind CSS** con una paleta propia (carbón, marfil, dorado y tonos cálidos)
- **React Router** para la navegación, con carga diferida de las rutas pesadas
- **Zustand** para el estado global, con persistencia en `localStorage`
- **lucide-react** para íconos

---

## Requisitos

- Node.js 18.18 o superior (recomendado Node 20 LTS)
- npm 9 o superior

---

## Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/<tu-usuario>/eclat-restaurante.git
cd eclat-restaurante

# 2. Instalar dependencias
npm install

# 3. Ejecutar en desarrollo (http://localhost:5173)
npm run dev

# 4. Verificar tipos
npm run typecheck

# 5. Generar la versión de producción
npm run build

# 6. Previsualizar el build de producción
npm run preview
```

---

## Estructura del proyecto

```
src/
├── components/
│   ├── admin/          # Secciones del panel (dashboard, reservas, menú, horarios, clientes, reportes)
│   ├── layout/         # Navbar, Footer, Layout, botón de WhatsApp
│   ├── map/            # Mapa de ubicación
│   ├── menu/           # Tarjetas, filtros y modal de detalle de platos
│   ├── newsletter/     # Formulario de suscripción
│   ├── reservations/   # Calendario, selector de turnos, flujo de reserva, gestión de reservas
│   └── ui/             # Componentes reutilizables: Button, Modal, Field, Feedback, DishVisual
├── data/
│   └── seed.ts         # Datos de demostración (platos, opiniones, configuración del local)
├── hooks/              # useTheme, usePageMeta, useScrollReveal, useDebouncedValue
├── lib/
│   ├── availability.ts # Cálculo de turnos disponibles y detección de duplicados
│   ├── validation.ts   # Validaciones de formularios
│   ├── stats.ts        # Estadísticas, clientes derivados, ocupación, exportación CSV
│   ├── menu.ts         # Categorías, preferencias, alérgenos y filtrado de la carta
│   ├── storage.ts      # Capa de almacenamiento local (demo)
│   ├── format.ts       # Formato de moneda y fechas (es-AR)
│   └── seo.ts          # Título, descripción y JSON-LD
├── pages/              # Home, Menú, Reservas, Administración, 404
├── services/
│   └── api.ts          # Capa de servicios asíncrona (punto de reemplazo por una API real)
├── store/
│   └── useAppStore.ts  # Estado global y reglas de negocio
├── types/
│   └── index.ts        # Tipos del dominio
├── App.tsx             # Definición de rutas
└── main.tsx            # Punto de entrada
```

---

## Decisiones de diseño

**Reglas de negocio en el store, no en la interfaz.** Crear, modificar y cancelar una reserva pasa siempre por `useAppStore`, que valida los datos, verifica la capacidad del turno y busca duplicados. Así la misma lógica protege la web pública y el panel.

**Capa de servicios asíncrona.** `src/services/api.ts` expone las operaciones como promesas con latencia simulada. Los componentes ya manejan estados de carga y error, así que al conectar un backend real solo cambia ese archivo.

**Disponibilidad calculada, no almacenada.** Los cubiertos disponibles de cada turno se calculan a partir de las reservas confirmadas. Cancelar una reserva libera el lugar automáticamente.

**Errores visibles y estados vacíos.** Cada sección tiene su estado vacío, los formularios muestran errores junto al campo, las acciones fallidas generan una notificación, y un límite de errores global evita pantallas en blanco.

**Accesibilidad.** Modales con gestión de foco y cierre con Escape, `aria-live` en los resultados de búsqueda y filtros, roles ARIA en calendario y selectores, y respeto por `prefers-reduced-motion`.

---

## Persistencia de datos (modo demostración)

Los datos se guardan en el **localStorage del navegador**, bajo la clave `eclat-demo:v1`.

- Las reservas, cambios de menú, horarios y suscripciones persisten al recargar la página.
- Los datos son **locales a cada navegador**: una reserva creada en Chrome no aparece en Firefox.
- Para volver a los datos de ejemplo, usá **"Restaurar datos de demo"** en el panel, o borrá la clave desde las herramientas de desarrollo.

Esta capa está pensada para demostración y revisión de código. Para producción, ver la sección siguiente.

---

## Imágenes

Por defecto, los platos y el hero usan **placeholders generados en código** (gradientes con la inicial del plato), para que el proyecto funcione sin dependencias externas ni fotografías con licencia.

Para usar fotografías reales:

1. Colocá las imágenes en `public/images/` (por ejemplo, `public/images/platos/vieira.jpg`).
2. Agregá un campo `image?: string` al tipo `Dish` en `src/types/index.ts`.
3. Reemplazá `DishVisual` por un `<img loading="lazy">` en `src/components/ui/DishVisual.tsx`.
4. Para el hero, reemplazá el `div` de fondo en `src/pages/HomePage.tsx` por una imagen con `object-cover`.

---

## Próximos pasos recomendados

- **Backend real**: API REST (Node + Express o Fastify) con PostgreSQL o SQLite. Las reservas quedarían compartidas entre todos los visitantes.
- **Autenticación del panel**: el panel actual no tiene login. En producción debe protegerse con sesiones o un proveedor de identidad.
- **Notificaciones por correo**: confirmación y recordatorio de reserva.
- **Pruebas automatizadas**: Vitest para la lógica de `lib/` y `store/`, y Playwright para los flujos de reserva.
- **Imágenes optimizadas**: formatos WebP/AVIF y `srcset` según el dispositivo.

---

## Licencia

Proyecto de demostración. Podés usarlo como base para tu portafolio o para un proyecto propio.

## Imágenes y móvil
- Los platos y el hero usan fotografías de demostración (loremflickr/picsum), con respaldo al degradado de `palette`. Para fotos propias: campo `image` en cada plato (`src/data/seed.ts`) y `/public/images/hero.jpg`.
- Navbar móvil con menú lateral accesible (foco atrapado, Escape, clic fuera, scroll bloqueado), CTA de reserva y cambio de tema; áreas táctiles ≥ 44 px, campos a 16 px (sin zoom en iOS) y respeto de safe-area.
