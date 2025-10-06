import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsPositive, Min } from 'class-validator';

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
