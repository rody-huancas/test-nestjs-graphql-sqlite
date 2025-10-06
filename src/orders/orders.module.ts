import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersResolver } from './orders.resolver';
import { Order } from './entities/order.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports  : [TypeOrmModule.forFeature([Order]), forwardRef(() => UsersModule)],
  providers: [OrdersResolver, OrdersService],
  exports  : [OrdersService],
})
export class OrdersModule {}
