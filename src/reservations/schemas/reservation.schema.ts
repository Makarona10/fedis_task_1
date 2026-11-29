import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types, Schema as MongooseSchema } from 'mongoose';

export type ReservationDocument = Reservation & Document;

export enum RESERVATION_STATUS {
  CONFIRMED = 'Confirmed',
  CANCELLED = 'Cancelled',
  COMPLETED = 'Completed',
}

@Schema({ timestamps: true })
export class Reservation {
  @Prop({ required: true, index: true, type: MongooseSchema.Types.ObjectId })
  resource: Types.ObjectId;

  @Prop({ required: true, index: true, type: MongooseSchema.Types.ObjectId })
  user: Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.String })
  startTime: string;

  @Prop({ required: true, type: MongooseSchema.Types.String })
  endTime: string;

  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({
    type: RESERVATION_STATUS,
    default: RESERVATION_STATUS.CONFIRMED,
  })
  status: RESERVATION_STATUS;

  createdAt: Date;
  updatedAt: Date;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
