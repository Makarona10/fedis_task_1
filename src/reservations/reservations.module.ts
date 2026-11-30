import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Reservation, ReservationSchema } from './schemas/reservation.schema';
import {
  Resource,
  ResourceSchema,
} from 'src/resources/schemas/resource.schema';
import { ReservationsController } from './reservations.controller';
import { ReservationsService } from './reservations.service';
import { ResourcesService } from 'src/resources/resources.service';
import { ReservationsCron } from './reservations.cron';

@Module({
  imports: [
    DatabaseModule,
    MongooseModule.forFeature([
      { name: Reservation.name, schema: ReservationSchema },
      { name: Resource.name, schema: ResourceSchema },
    ]),
  ],
  controllers: [ReservationsController],
  providers: [ReservationsService, ResourcesService, ReservationsCron],
  exports: [
    MongooseModule.forFeature([
      { name: Reservation.name, schema: ReservationSchema },
    ]),
  ],
})
export class ReservationsModule {}
