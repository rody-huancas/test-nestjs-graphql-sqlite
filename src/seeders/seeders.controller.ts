import { Repository } from 'typeorm';
import { Controller, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { Order, OrderStatus } from 'src/orders/entities/order.entity';

@Controller('seed')
export class SeedersController {
  constructor(
    @InjectRepository(User)  private userRepository : Repository<User>,
    @InjectRepository(Order) private orderRepository: Repository<Order>,
  ) {}

  @Post()
  async seed() {
    try {
      await this.orderRepository.clear();
      await this.userRepository.clear();

      const users  = await this.createUsers();
      const orders = await this.createOrders(users);

      return {
        success: true,
        message: 'Base de datos poblada exitosamente',
        data   : {
          users : users.length,
          orders: orders.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error al poblar la base de datos',
        error  : error.message,
      };
    }
  }

  private async createUsers(): Promise<User[]> {
    const usersData = [
      { name: 'Juan Pérez'      , email: 'juan.perez@example.com'       },
      { name: 'María García'    , email: 'maria.garcia@example.com'     },
      { name: 'Carlos López'    , email: 'carlos.lopez@example.com'     },
      { name: 'Ana Martínez'    , email: 'ana.martinez@example.com'     },
      { name: 'Pedro Rodríguez' , email: 'pedro.rodriguez@example.com'  },
      { name: 'Laura Sánchez'   , email: 'laura.sanchez@example.com'    },
      { name: 'Diego Torres'    , email: 'diego.torres@example.com'     },
      { name: 'Sofia Ramírez'   , email: 'sofia.ramirez@example.com'    },
      { name: 'Miguel Flores'   , email: 'miguel.flores@example.com'    },
      { name: 'Valentina Castro', email: 'valentina.castro@example.com' },
    ];

    const users: User[] = [];
    for (const userData of usersData) {
      const user      = this.userRepository.create(userData);
      const savedUser = await this.userRepository.save(user);

      users.push(savedUser);
    }

    return users;
  }

  private async createOrders(users: User[]): Promise<Order[]> {
    const orderDescriptions = [
      'Compra de laptop y accesorios',
      'Set de libros técnicos',
      'Curso online de programación',
      'Suscripción mensual premium',
      'Audífonos inalámbricos',
      'Teclado mecánico RGB',
      'Monitor 27 pulgadas',
      'Mouse gaming',
      'Webcam HD',
      'Micrófono USB',
      'Silla ergonómica',
      'Escritorio ajustable',
      'Lámpara LED',
      'Organizador de cables',
      'Hub USB-C',
      'Disco duro externo 2TB',
      'Memoria RAM 32GB',
      'SSD NVMe 1TB',
      'Tarjeta gráfica',
      'Procesador de última generación',
    ];

    const statuses = [
      OrderStatus.PENDING,
      OrderStatus.PROCESSING,
      OrderStatus.COMPLETED,
      OrderStatus.CANCELLED,
    ];

    const orders: Order[] = [];

    for (const user of users) {
      const numOrders = Math.floor(Math.random() * 4) + 2;

      for (let i = 0; i < numOrders; i++) {
        const randomDescription = orderDescriptions[Math.floor(Math.random() * orderDescriptions.length)];
        const randomTotal       = parseFloat((Math.random() * 1000 + 50).toFixed(2));
        const randomStatus      = statuses[Math.floor(Math.random() * statuses.length)];

        const order = this.orderRepository.create({
          description: randomDescription,
          total      : randomTotal,
          status     : randomStatus,
          userId     : user.id,
        });

        const savedOrder = await this.orderRepository.save(order);
        orders.push(savedOrder);
      }
    }

    return orders;
  }
}
