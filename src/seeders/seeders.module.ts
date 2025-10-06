import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { Order } from 'src/orders/entities/order.entity';
import { SeedersController } from './seeders.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User, Order])],
  controllers: [SeedersController],
})
export class SeedersModule {}
