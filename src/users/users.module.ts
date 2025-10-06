import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';
import { OrdersModule } from '../orders/orders.module';
import { UsersResolver } from './users.resolver';

@Module({
  imports  : [TypeOrmModule.forFeature([User]), OrdersModule],
  providers: [UsersResolver, UsersService],
  exports  : [UsersService],
})
export class UsersModule {}
