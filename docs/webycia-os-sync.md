# Webycia OS · API de sincronización

Formación&cia lee su contenido dinámico de Supabase (`fyc_*`) y expone una API
autenticada para que Webycia OS cree, actualice y publique contenido o conmute
el cortafuegos de pre-lanzamiento.

## Autenticación

Todas las rutas `/api/sync/*` requieren el token `FORMATION_SYNC_TOKEN`:

```http
Authorization: Bearer <FORMATION_SYNC_TOKEN>
```

o, alternativamente:

```http
x-sync-token: <FORMATION_SYNC_TOKEN>
```

- Sin `FORMATION_SYNC_TOKEN` configurado, la API responde `503`.
- Token ausente o incorrecto: `401`.
- La API de escritura requiere `NEXT_PUBLIC_SUPABASE_URL` y
  `SUPABASE_SERVICE_ROLE_KEY`; si faltan, responde `503`.

Todas las respuestas usan `Cache-Control: no-store`. Los cuerpos son JSON.

## Acciones comunes

| Acción | Efecto |
| --- | --- |
| `upsert` | Crea o actualiza el registro por `id`/`slug`. |
| `publish` | Marca el contenido como visible (`active`/`published`). |
| `unpublish` | Lo oculta sin borrarlo. |
| `delete` | Lo elimina. |

El cuerpo puede envolver el recurso (`{ "offer": { ... } }`) o enviarlo en la
raíz. Se aceptan claves en camelCase y snake_case.

## Ofertas · `POST /api/sync/offers`

```json
{
  "action": "upsert",
  "offer": {
    "id": "webycia-practicas-fullstack-ia",
    "title": "Prácticas en Desarrollo Fullstack con Agentes de IA",
    "company": "Web&cia",
    "companyType": "Estudio digital",
    "municipality": "Valdemorillo",
    "mode": "Híbrido",
    "type": "Prácticas curriculares",
    "area": "Desarrollo Web & IA",
    "duration": "4 meses · 20 h/semana",
    "schedule": "Tardes, compatible con clase",
    "startDate": "2027-01-01",
    "compensation": "Bolsa de prácticas 420 €/mes",
    "description": "Texto de la oferta…",
    "responsibilities": ["…"],
    "requirements": ["…"],
    "extras": ["…"],
    "publishedAt": "2026-12-01",
    "seats": 2,
    "featured": true,
    "active": true
  }
}
```

Requeridos en `upsert`: `id`, `title`, `company`.

## Eventos · `POST /api/sync/events`

```json
{
  "action": "upsert",
  "event": {
    "id": "meetup-primer-commit-valdemorillo",
    "title": "Meetup: tu primer commit",
    "type": "Meetup",
    "date": "2026-12-12",
    "time": "18:30",
    "duration": "2 h",
    "format": "Presencial",
    "venue": "Centro Cultural Giralt Laporta",
    "municipality": "Valdemorillo",
    "speakers": ["Equipo Formación&cia"],
    "description": "Texto del evento…",
    "agenda": ["18:30 · Bienvenida"],
    "seats": 60,
    "seatsAvailable": 18,
    "level": "Principiante",
    "price": "Gratis",
    "featured": true,
    "published": true
  }
}
```

Requeridos en `upsert`: `id`, `title`.

## Rutas formativas · `POST /api/sync/routes`

`id` es el `slug` de la ruta.

```json
{
  "action": "upsert",
  "route": {
    "slug": "ia-aplicada-negocio",
    "title": "IA aplicada a negocio y productividad",
    "area": "Desarrollo Web & IA",
    "summary": "Resumen…",
    "description": "Descripción larga…",
    "level": "Desde cero",
    "duration": "8 semanas · 40 h",
    "hours": 40,
    "keyTools": ["ChatGPT", "Make"],
    "outcomes": ["…"],
    "finalProject": "…",
    "requirements": "…",
    "accent": "accent",
    "modules": [
      {
        "title": "1 · Detectar la oportunidad",
        "description": "…",
        "deliverable": "Mapa del proceso",
        "duration": "1 semana"
      }
    ],
    "published": true
  }
}
```

Requeridos en `upsert`: `slug`, `title`.

## Comunidad · `POST /api/sync/threads`

Acciones extra: `pin` y `unpin`.

```json
{
  "action": "upsert",
  "thread": {
    "id": "opcional-uuid",
    "categoryId": "dudas-codigo-ia",
    "title": "¿Cómo testeo un componente cliente?",
    "author": "Álvaro",
    "role": "Miembro",
    "content": "Contenido del hilo…",
    "pinned": false,
    "published": true,
    "views": 0
  }
}
```

Requeridos en `upsert`: `categoryId`, `title`, `author`, `content`. Si no se
envía `id`, se genera un UUID.

## Alianzas · `/api/sync/alliances`

`GET` devuelve la red de aliados; `POST` la modifica.

```json
{
  "action": "upsert",
  "alliance": {
    "id": "webycia",
    "name": "Web&cia",
    "type": "Empresa",
    "municipality": "Valdemorillo",
    "contribution": "Prácticas reales de desarrollo fullstack…",
    "active": true,
    "sortOrder": 10
  }
}
```

Requeridos en `upsert`: `id`, `name`, `type`.

## Leads B2B · `/api/sync/leads`

- `GET` lista las solicitudes (`?status=new|contacted|agreement|discarded`).
- `POST` cambia el estado:

```json
{ "id": "uuid-del-lead", "status": "contacted" }
```

## Cortafuegos · `/api/sync/site-lock`

- `GET` devuelve el estado efectivo.
- `POST` conmuta el cortafuegos:

```json
{ "enabled": false }
```

Precedencia:

1. `SITE_LOCK_ENABLED=true|false` (variable de entorno explícita).
2. Estado remoto en `fyc_settings.site_lock_enabled`.
3. Bloqueado por defecto.

Si `SITE_LOCK_ENABLED` está definido, el cambio remoto se guarda pero no surte
efecto hasta retirar la variable de entorno (la respuesta lo indica en `note`).

## Tablas

| Tabla | Uso |
| --- | --- |
| `fyc_offers` | Ofertas de prácticas y empleo junior. |
| `fyc_events` | Agenda de eventos. |
| `fyc_routes` | Rutas formativas. |
| `fyc_forum_threads` | Hilos del foro. |
| `fyc_forum_replies` | Respuestas del foro. |
| `fyc_alliances` | Red pública de aliados. |
| `fyc_leads_alliances` | Solicitudes B2B entrantes. |
| `fyc_applications` | Candidaturas a ofertas. |
| `fyc_registrations` | Inscripciones a eventos. |
| `fyc_settings` | Estado remoto del cortafuegos. |

Cuando una tabla está vacía o Supabase no está configurado, el sitio usa el seed
de `src/lib/data` automáticamente.

## Portal del alumno · `/api/sync/students`

Autenticación idéntica al resto (`Authorization: Bearer <FORMATION_SYNC_TOKEN>`). Requiere
`SUPABASE_SERVICE_ROLE_KEY` porque escribe con el rol de servicio. El campo `resource` elige el
recurso: `student`, `enrollment` o `diploma`.

### Alta o actualización de alumno

```json
{
  "resource": "student",
  "action": "upsert",
  "student": {
    "email": "lucia@example.com",
    "fullName": "Lucía Gómez Pérez",
    "password": "Sierra2026",
    "municipality": "Valdemorillo",
    "profile": "Estudiante",
    "level": "Desde cero",
    "areas": ["IA Aplicada", "Data Science"]
  }
}
```

`password` solo es obligatorio si la cuenta no existe. Para desactivar una cuenta:

```json
{ "resource": "student", "action": "delete", "student": { "email": "lucia@example.com" } }
```

### Matrícula en una ruta

```json
{
  "resource": "enrollment",
  "action": "upsert",
  "enrollment": {
    "email": "lucia@example.com",
    "routeSlug": "ia-aplicada-negocio",
    "groupName": "Grupo Sierra · Otoño 2026",
    "progress": 40,
    "status": "active"
  }
}
```

### Diploma verificable

```json
{
  "resource": "diploma",
  "action": "upsert",
  "diploma": {
    "code": "FYC-2026-A1B2",
    "email": "lucia@example.com",
    "title": "IA aplicada a negocio y productividad",
    "routeSlug": "ia-aplicada-negocio",
    "hours": 40,
    "level": "Desde cero",
    "issuedAt": "2026-05-20"
  }
}
```

El código debe cumplir `^FYC-[0-9]{4}-[A-Z0-9]{4}$`. El alumno lo ve en `/mi-campus` y puede
imprimirlo o guardarlo en PDF desde `/mi-campus/diplomas/<código>`.

## Portal Asociado · `POST /api/sync/asociados`

Segundo rol privado (empresas y centros). La entidad se crea en el alta pública con convenio
`pending`; Webycia OS valida el alta, lo pasa a `active` y provisiona ofertas, alumnos y
formaciones FUNDAE.

Recursos: `associate`, `offer`, `trainee`, `training`.

### Validar el alta de una entidad

```json
{
  "resource": "associate",
  "action": "upsert",
  "associate": {
    "email": "alta@aulasierra.example",
    "convenioStatus": "active"
  }
}
```

Si la entidad aún no existe se puede crear con `razonSocial`, `cif`, `personaContacto`,
`municipio`, `tipoEntidad`, `password` (mínimo 8 caracteres) y `convenioStatus`. Con `action:
"delete"` se marca `status: deleted` y la sesión deja de ser válida.

### Aprobar o cerrar una oferta

```json
{
  "resource": "offer",
  "action": "upsert",
  "offer": {
    "associateId": "<uuid>",
    "id": "aso-<uuid>",
    "status": "published"
  }
}
```

Estados válidos: `draft`, `review`, `published`, `closed`. Solo las `published` aparecen en
`/ofertas` y aceptan candidaturas.

### Alumno en convenio de prácticas

```json
{
  "resource": "trainee",
  "action": "upsert",
  "trainee": {
    "associateId": "<uuid>",
    "id": "tra-<uuid>",
    "studentName": "Lucía Gómez",
    "studentEmail": "lucia@example.com",
    "programa": "Convenio de prácticas",
    "routeSlug": "desarrollo-web-ia",
    "groupName": "Grupo enero",
    "hours": 300,
    "progress": 40,
    "status": "active",
    "startDate": "2026-01-10",
    "endDate": "2026-05-10",
    "tutor": "Ana Torres"
  }
}
```

### Formación bonificada FUNDAE

```json
{
  "resource": "training",
  "action": "upsert",
  "training": {
    "associateId": "<uuid>",
    "id": "for-<uuid>",
    "title": "IA aplicada para equipos",
    "groupName": "Grupo A",
    "hours": 20,
    "participants": 12,
    "bonified": true,
    "status": "in_progress",
    "startDate": "2026-02-01",
    "endDate": "2026-02-20"
  }
}
```

La entidad resuelve `associateId` o `email`. Sin `associateId`, se puede enviar el `email`
corporativo de la entidad. Todos los registros se guardan solo en servidor (RLS sin políticas).
