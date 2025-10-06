# NestJS GraphQL API con TypeORM y SQLite

## Descripción del Proyecto

API GraphQL construida con NestJS y TypeORM que gestiona usuarios y órdenes. La aplicación utiliza SQLite como base de datos en memoria y proporciona un esquema GraphQL completo para operaciones CRUD con validaciones robustas.

## Tecnologías Utilizadas

- **NestJS 11.0**: Framework de Node.js para aplicaciones del lado del servidor
- **GraphQL 16.11**: Lenguaje de consulta para APIs con Apollo Server
- **TypeORM 0.3**: ORM para TypeScript y JavaScript
- **SQLite (sql.js)**: Motor de base de datos SQL
- **TypeScript**: Superset tipado de JavaScript
- **Class Validator/Transformer**: Validación y transformación de datos

## Arquitectura del Proyecto

El proyecto sigue una arquitectura modular basada en el patrón de diseño de NestJS:

```
src/
├── main.ts                     # Punto de entrada de la aplicación
├── app.module.ts               # Módulo raíz con configuración de GraphQL y TypeORM
├── schema.gql                  # Esquema GraphQL generado automáticamente
├── users/                      # Módulo de usuarios
│   ├── dto/
│   │   └── create-user.input.ts    # DTO para crear usuarios
│   ├── entities/
│   │   └── user.entity.ts          # Entidad User con decoradores TypeORM y GraphQL
│   ├── users.module.ts             # Configuración del módulo
│   ├── users.resolver.ts           # Resolvers GraphQL
│   └── users.service.ts            # Lógica de negocio
├── orders/                         # Módulo de órdenes
│   ├── dto/
│   │   └── create-order.input.ts   # DTO para crear órdenes
│   ├── entities/
│   │   └── order.entity.ts         # Entidad Order con enum OrderStatus
│   ├── orders.module.ts            # Configuración del módulo
│   ├── orders.resolver.ts          # Resolvers GraphQL
│   └── orders.service.ts           # Lógica de negocio
└── seeders/                        # Módulo para poblar datos de prueba
    ├── seeders.module.ts           # Configuración del módulo
    └── seeders.controller.ts       # Controlador REST para seeding
```


## Instalación

1. Clonar el repositorio:
```bash
git clone https://github.com/rody-huancas/test-nestjs-graphql-sqlite
cd test-nestjs-graphql-sqlite
```

2. Instalar dependencias:
```bash
pnpm install
```

3. La aplicación está lista para ejecutarse (no requiere configuración adicional de base de datos)

## Configuración de la Base de Datos

La aplicación utiliza SQLite con TypeORM configurado en `app.module.ts`:

```typescript
TypeOrmModule.forRoot({
  type: 'sqljs',
  location: 'database.sqlite',
  autoSave: true,
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  synchronize: true,
})
```

**Características:**
- Base de datos SQLite embebida (no requiere instalación)
- Sincronización automática del esquema
- Guardado automático de cambios
- Entidades detectadas automáticamente

## Entidades y Relaciones

### User (Usuario)

```typescript
@Entity()
@ObjectType()
export class User {
  @PrimaryGeneratedColumn()
  @Field(() => Int)
  id: number;

  @Column()
  @Field()
  name: string;

  @Column({ unique: true })
  @Field()
  email: string;

  @OneToMany(() => Order, (order) => order.user)
  @Field(() => [Order], { nullable: true })
  orders?: Order[];
}
```

**Campos:**
- `id`: Identificador único autogenerado
- `name`: Nombre del usuario (mínimo 3 caracteres)
- `email`: Correo electrónico único
- `orders`: Relación uno a muchos con órdenes

### Order (Orden)

```typescript
@Entity()
@ObjectType()
export class Order {
  @PrimaryGeneratedColumn()
  @Field(() => Int)
  id: number;

  @Column()
  @Field()
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @Field()
  total: number;

  @Column({ type: 'varchar', default: OrderStatus.PENDING })
  @Field(() => OrderStatus)
  status: OrderStatus;

  @CreateDateColumn()
  @Field()
  createdAt: Date;

  @Column()
  @Field(() => Int)
  userId: number;

  @ManyToOne(() => User, user => user.orders)
  @Field(() => User)
  user: User;
}
```

**Campos:**
- `id`: Identificador único autogenerado
- `description`: Descripción de la orden
- `total`: Monto total (decimal con 2 decimales)
- `status`: Estado de la orden (enum)
- `createdAt`: Fecha de creación automática
- `userId`: ID del usuario propietario
- `user`: Relación muchos a uno con usuario

**Estados de Orden (OrderStatus):**
- `PENDING`: Orden pendiente
- `PROCESSING`: Orden en proceso
- `COMPLETED`: Orden completada
- `CANCELLED`: Orden cancelada

### Diagrama de Relaciones

```
User (1) ──────< (N) Order
  id                   id
  name                 description
  email                total
  orders[]             status
                       createdAt
                       userId
                       user
```

## Endpoints Disponibles

### GraphQL

- **POST** `/graphql` - Endpoint principal de GraphQL
- **GET** `/graphql` - GraphQL Playground (solo en desarrollo)

### REST

- **POST** `/seed` - Poblar la base de datos con datos de prueba

## Queries y Mutations de GraphQL

### Usuarios

#### Obtener todos los usuarios

```graphql
query {
  users {
    id
    name
    email
    orders {
      id
      description
      total
      status
      createdAt
    }
  }
}
```

**Respuesta esperada:**
```json
{
  "data": {
    "users": [
      {
        "id": 1,
        "name": "Rody Huancas",
        "email": "rody@correo.com",
        "orders": [
          {
            "id": 1,
            "description": "Laptop",
            "total": 999.99,
            "status": "COMPLETED",
            "createdAt": "2025-10-06T15:30:00.000Z"
          }
        ]
      }
    ]
  }
}
```

#### Obtener un usuario por ID

```graphql
query {
  user(id: 1) {
    id
    name
    email
    orders {
      id
      description
      total
      status
    }
  }
}
```

**Respuesta esperada:**
```json
{
  "data": {
    "user": {
      "id": 1,
      "name": "Rody Huancas",
      "email": "rody@correo.com",
      "orders": []
    }
  }
}
```

#### Crear un nuevo usuario

```graphql
mutation {
  createUser(createUserInput: {
    name: "Rody Huancas",
    email: "rody@correo.com"
  }) {
    id
    name
    email
  }
}
```

**Respuesta esperada:**
```json
{
  "data": {
    "createUser": {
      "id": 2,
      "name": "Rody Huancas",
      "email": "rody@correo.com"
    }
  }
}
```

**Error si el email ya existe:**
```json
{
  "errors": [
    {
      "message": "El email ya está registrado",
      "extensions": {
        "code": "CONFLICT"
      }
    }
  ]
}
```

### Órdenes

#### Obtener todas las órdenes

```graphql
query {
  orders {
    id
    description
    total
    status
    createdAt
    user {
      id
      name
      email
    }
  }
}
```

**Respuesta esperada:**
```json
{
  "data": {
    "orders": [
      {
        "id": 1,
        "description": "Laptop y accesorios",
        "total": 1299.99,
        "status": "PENDING",
        "createdAt": "2025-10-06T15:30:00.000Z",
        "user": {
          "id": 1,
          "name": "Juan Pérez",
          "email": "juan.perez@example.com"
        }
      }
    ]
  }
}
```

#### Obtener una orden por ID

```graphql
query {
  order(id: 1) {
    id
    description
    total
    status
    createdAt
    user {
      name
      email
    }
  }
}
```

#### Crear una nueva orden

```graphql
mutation {
  createOrder(createOrderInput: {
    description: "Laptop Dell XPS 15",
    total: 1499.99,
    userId: 1
  }) {
    id
    description
    total
    status
    createdAt
  }
}
```

**Respuesta esperada:**
```json
{
  "data": {
    "createOrder": {
      "id": 2,
      "description": "Laptop Dell XPS 15",
      "total": 1499.99,
      "status": "PENDING",
      "createdAt": "2025-10-06T16:00:00.000Z"
    }
  }
}
```

**Error si el usuario no existe:**
```json
{
  "errors": [
    {
      "message": "Usuario con ID 999 no encontrado",
      "extensions": {
        "code": "NOT_FOUND"
      }
    }
  ]
}
```

## Validaciones Implementadas

La aplicación incluye validaciones robustas utilizando `class-validator`:

### Validaciones de Usuario

**CreateUserInput:**
```typescript
@InputType()
export class CreateUserInput {
  @Field()
  @IsNotEmpty()
  @MinLength(3)
  name: string;

  @Field()
  @IsEmail()
  email: string;
}
```

- **name**: No puede estar vacío, mínimo 3 caracteres
- **email**: Debe ser un formato de email válido
- **email único**: Validado en el servicio, no permite duplicados

### Validaciones de Orden

**CreateOrderInput:**
```typescript
@InputType()
export class CreateOrderInput {
  @Field()
  @IsNotEmpty()
  description: string;

  @Field()
  @IsPositive()
  @Min(0)
  total: number;

  @Field(() => Int)
  userId: number;
}
```

- **description**: No puede estar vacío
- **total**: Debe ser un número positivo mayor a 0
- **userId**: Debe existir en la base de datos (validado en el servicio)

### Validaciones a Nivel de Base de Datos

- **Email único**: Constraint de base de datos en la columna email
- **Estados válidos**: Solo acepta valores del enum OrderStatus
- **Relaciones**: Valida la existencia del usuario antes de crear una orden

## Seeder - Poblar Base de Datos

El módulo de seeders permite poblar la base de datos con datos de prueba de manera rápida.

### Usando el Endpoint REST

```bash
POST http://localhost:3001/seed
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Base de datos poblada exitosamente",
  "data": {
    "users": 10,
    "orders": 25
  }
}
```
