import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  RESERVATION_STATUS,
  Reservation,
  ReservationDocument,
} from './schemas/reservation.schema';

@Injectable()
export class ReservationsCron {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<ReservationDocument>,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async updateExpiredReservations() {
    try {
      const currentDate = new Date().toISOString().slice(0, 10);
      const currentTime = new Date().toTimeString().slice(0, 5);
      console.log(currentDate, currentTime);
      await this.reservationModel.updateMany(
        {
          endTime: { $lt: currentTime },
          date: currentDate,
        },
        {
          status: RESERVATION_STATUS.COMPLETED,
        },
      );
    } catch (error) {
      console.error(
        'Error happened while updating reservations status in the cronjob',
        error,
      );
    }
  }
}
