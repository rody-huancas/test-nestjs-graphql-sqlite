import { Field, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { User } from 'src/users/entities/user.entity';
import { Column, PrimaryGeneratedColumn, Entity, ManyToOne, CreateDateColumn } from 'typeorm';

export enum OrderStatus {
  PENDING    = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED  = 'COMPLETED',
  CANCELLED  = 'CANCELLED'
}

registerEnumType(OrderStatus, {
  name       : 'OrderStatus',
  description: 'Los posibles estados de una orden'
});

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