import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Reservation,
  ReservationDocument,
  RESERVATION_STATUS,
} from './schemas/reservation.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import {
  FilterReservationsDTO,
  FilterReservationsByDateDTO,
  CreateReservationDTO,
} from './dto/reservations.dto';
import { isDatePast, isDurationValid } from 'src/common/helpers';
import { ResourcesService } from 'src/resources/resources.service';

@Injectable()
export class ReservationsService {
  readonly ITEMS_PER_PAGE = 15;

  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<ReservationDocument>,
    private readonly resourcesService: ResourcesService,
  ) {}

  async createReservation(userId: string, body: CreateReservationDTO) {
    const { day, from, to, resourceId } = body;
    if (!isDurationValid(from, to))
      throw new BadRequestException('Please enter a valid timezone');
    if (isDatePast(day))
      throw new BadRequestException('Please enter a valid date');
    const resource = await this.resourcesService.getResource(resourceId);
    if (!resource) throw new NotFoundException("Resource doesn't exist");
    if (!resource.canReserve)
      throw new BadRequestException('This resource cannot be reserved at the meantime');
    for (let i = 0; i < 5; i++) {
      if (!resource.locked) {
        const resourceLocked =
          await this.resourcesService.lockResource(resourceId);
        if (!resourceLocked) {
          setTimeout(() => {}, 50);
          continue;
        }
        const isSlotAvailable = (
          await this.resourcesService.checkSlotAvailability(
            resourceId,
            day,
            from,
            to,
          )
        ).available;
        if (!isSlotAvailable) {
          await this.resourcesService.unlockResource(resourceId);
          throw new BadRequestException('This slot is fully reserved');
        }
        await this.reservationModel.create({
          user: userId,
          startTime: from,
          endTime: to,
          resource: resourceId,
          date: day,
        });
        await this.resourcesService.unlockResource(resourceId);
        return;
      }
    }
    throw new BadRequestException(
      'Could not create reservation, please try again',
    );
  }

  async getAllReservations(page: number = 1) {
    const [reservations, total] = await Promise.all([
      this.reservationModel
        .find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * this.ITEMS_PER_PAGE)
        .limit(this.ITEMS_PER_PAGE),
      this.reservationModel.countDocuments(),
    ]);
    const totalPages = Math.ceil(total / this.ITEMS_PER_PAGE);
    return {
      data: reservations,
      meta: { pages: totalPages, page, total },
    };
  }

  async getReservationDetails(id: string) {
    const reservation = await this.reservationModel.findById(id);
    if (!reservation) throw new NotFoundException('Reservation not found');
    return reservation;
  }

  async getUserReservations(userId: string, page: number = 1) {
    const query = { user: userId };
    const [reservations, total] = await Promise.all([
      this.reservationModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * this.ITEMS_PER_PAGE)
        .limit(this.ITEMS_PER_PAGE),
      this.reservationModel.countDocuments(query),
    ]);
    const totalPages = Math.ceil(total / this.ITEMS_PER_PAGE);
    return {
      data: reservations,
      meta: { pages: totalPages, page, total },
    };
  }

  async cancelReservation(id: string, userId: string) {
    const reservation = await this.reservationModel.findById(id);
    if (!reservation) throw new NotFoundException('Reservation not found');
    if (reservation.user.toString() !== userId)
      throw new NotFoundException('Reservation not found');
    reservation.status = RESERVATION_STATUS.CANCELLED;
    await reservation.save();
    return reservation;
  }

  async filterReservationsByStatus(filters: FilterReservationsDTO) {
    const page = filters.page || 1;
    const query: Record<string, any> = {};
    if (filters.status) {
      query.status = filters.status;
    }
    const [reservations, total] = await Promise.all([
      this.reservationModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * this.ITEMS_PER_PAGE)
        .limit(this.ITEMS_PER_PAGE),
      this.reservationModel.countDocuments(query),
    ]);
    const totalPages = Math.ceil(total / this.ITEMS_PER_PAGE);
    return {
      data: reservations,
      meta: { pages: totalPages, page, total },
    };
  }

  async filterReservationsByDate(filters: FilterReservationsByDateDTO) {
    const isTimeValid = isDurationValid(filters.startTime, filters.endTime);
    if (!isTimeValid) throw new BadRequestException('Invalid time range');
    const page = filters.page || 1;
    const query: Record<string, any> = {};

    if (filters.startTime) {
      query.startTime = { $gte: filters.startTime };
    }
    if (filters.endTime) {
      query.endTime = { $lte: filters.endTime };
    }

    const [reservations, total] = await Promise.all([
      this.reservationModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * this.ITEMS_PER_PAGE)
        .limit(this.ITEMS_PER_PAGE),
      this.reservationModel.countDocuments(query),
    ]);
    const totalPages = Math.ceil(total / this.ITEMS_PER_PAGE);
    return {
      data: reservations,
      meta: { pages: totalPages, page, total },
    };
  }
}
