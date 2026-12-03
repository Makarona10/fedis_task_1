import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Resource, ResourceDocument } from './schemas/resource.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import {
  CreateResourceDTO,
  FilterResourcesDTO,
  GetAllResourcesAdminDTO,
  UpdateResourceDTO,
} from './dto/resources-admin.dto';
import { isDatePast, isDurationValid } from 'src/common/helpers';
import {
  Reservation,
  RESERVATION_STATUS,
  ReservationDocument,
} from 'src/reservations/schemas/reservation.schema';

interface AvailableSlot {
  from: string;
  to: string;
}

@Injectable()
export class ResourcesService {
  constructor(
    @InjectModel(Resource.name)
    private readonly resourceModel: Model<ResourceDocument>,
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<ReservationDocument>,
  ) {}

  readonly ITEMS_PER_PAGE = 15;

  increaseTime30Minutes(time: string) {
    const hours = Number(time.split(':')[0]);
    const minutes = Number(time.split(':')[1]);

    const newMinutes = minutes === 0 ? 30 : 0;
    const newHours = minutes === 0 ? hours : hours + 1;

    return `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}`;
  }

  async lockResource(id: string) {
    const updatedResource = await this.resourceModel.updateOne(
      { _id: id, deleted: false, locked: false },
      { $set: { locked: true } },
    );
    return !!updatedResource.matchedCount;
  }

  async unlockResource(id: string) {
    const updatedResource = await this.resourceModel.updateOne(
      { _id: id, deleted: false },
      { $set: { locked: false } },
    );
    return;
  }

  async getResource(id: string) {
    const resource = await this.resourceModel.findById({
      _id: id,
      deleted: false,
    });
    if (!resource) throw new NotFoundException('This resource is not existed');
    return resource;
  }

  async getAllResourcesAdmin(filters: GetAllResourcesAdminDTO) {
    const page = filters.page || 1;
    const query = { deleted: false };
    const [results, total] = await Promise.all([
      this.resourceModel
        .find(query)
        .sort({ createdAt: filters.dateOrder })
        .skip((page - 1) * this.ITEMS_PER_PAGE)
        .limit(this.ITEMS_PER_PAGE),
      this.resourceModel.countDocuments(query),
    ]);
    const totalPages = Math.ceil(total / this.ITEMS_PER_PAGE);
    return {
      data: results,
      meta: { pages: totalPages, page, total },
    };
  }

  async createResource(body: CreateResourceDTO) {
    const isOpenHoursValid = isDurationValid(
      body.operatingHours.openTime,
      body.operatingHours.closeTime,
    );
    if (!isOpenHoursValid)
      throw new BadRequestException(
        'Please make sure to enter valid working hours',
      );
    const similarResource = await this.resourceModel.findOne({
      name: body.name,
    });
    if (similarResource?.name)
      throw new BadRequestException(
        'There is an existing resource with the same name',
      );
    await this.resourceModel.create(body);
    return;
  }

  async updateResource(id: string, body: UpdateResourceDTO) {
    const isOpenHoursValid = isDurationValid(
      body.operatingHours.openTime,
      body.operatingHours.closeTime,
    );
    if (!isOpenHoursValid)
      throw new BadRequestException(
        'Please make sure to enter valid working hours',
      );
    const updatedResource = await this.resourceModel.updateOne(
      { _id: id, deleted: false },
      { $set: body },
    );
    if (updatedResource.matchedCount === 0)
      throw new NotFoundException('This resource is not existed');
    return;
  }

  async deleteResource(id: string) {
    const deletedResource = await this.resourceModel.updateOne(
      { _id: id },
      { $set: { deleted: true } },
    );
    if (deletedResource.matchedCount === 0)
      throw new NotFoundException('This resource is not existed');
    return;
  }

  async searchResource(name: string, page: number = 1) {
    const query = {
      name: { $regex: name, $options: 'i' },
      deleted: false,
    };
    const [resources, total] = await Promise.all([
      this.resourceModel
        .find(query)
        .skip((page - 1) * this.ITEMS_PER_PAGE)
        .limit(this.ITEMS_PER_PAGE),
      this.resourceModel.countDocuments(query),
    ]);
    const totalPages = Math.ceil(total / this.ITEMS_PER_PAGE);
    return {
      data: resources,
      meta: { pages: totalPages, page, total },
    };
  }

  async checkAvailability(resourceId: string, day: string) {
    const resource = await this.getResource(resourceId);
    console.log(day);
    if (!resource) return new BadRequestException("Resource doesn't exist");
    if (isDatePast(day))
      throw new BadRequestException('Please enter a valid date');
    if (!resource.canReserve) return null;
    const dayReservations = await this.reservationModel
      .find({
        resource: resourceId,
        date: day,
        status: RESERVATION_STATUS.CONFIRMED,
      })
      .sort({ startTime: 'asc' });
    if (dayReservations.length === 0)
      return [
        {
          from: resource.operatingHours.openTime,
          to: resource.operatingHours.closeTime,
        },
      ];
    let startTime: string | null = resource.operatingHours.openTime;
    const timeZone = [startTime, this.increaseTime30Minutes(startTime)];
    startTime = null;
    const availableSlots: AvailableSlot[] = [];
    while (true) {
      const reservationsMatching = dayReservations.filter(
        (r) => r.startTime <= timeZone[0] && r.endTime >= timeZone[1],
      );
      if (reservationsMatching.length >= resource.capacity) {
        if (startTime && startTime !== timeZone[0]) {
          availableSlots.push({ from: startTime, to: timeZone[0] });
          startTime = null;
        }
      } else {
        if (!startTime) {
          startTime = timeZone[0];
        }
      }
      timeZone[0] = this.increaseTime30Minutes(timeZone[0]);
      timeZone[1] = this.increaseTime30Minutes(timeZone[1]);
      if (timeZone[0] == resource.operatingHours.closeTime) break;
    }
    availableSlots.push({
      from: startTime,
      to: resource.operatingHours.closeTime,
    });
    return availableSlots;
  }

  async checkSlotAvailability(
    resourceId: string,
    day: string,
    from: string,
    to: string,
  ) {
    if (!isDurationValid(from, to))
      throw new BadRequestException('Please enter a valid timezone');
    const resource = await this.getResource(resourceId);
    if (!resource) throw new BadRequestException("Resource doesn't exist");
    if (
      from < resource.operatingHours.openTime ||
      to > resource.operatingHours.closeTime
    )
      throw new BadRequestException('Timezone is out of operating hours range');
    if (isDatePast(day))
      throw new BadRequestException('Please enter a valid date');
    if (!resource.canReserve) return null;
    const dayReservations = await this.reservationModel
      .find({
        resource: resourceId,
        date: day,
        startTime: { $gte: from },
        endTime: { $lte: to },
        status: RESERVATION_STATUS.CONFIRMED,
      })
      .sort({ startTime: 'asc' });

    console.log(dayReservations);
    const isSlotAvailable = dayReservations.length >= 12 ? false : true;

    return { available: isSlotAvailable };
  }

  async filterResources(filters: FilterResourcesDTO) {
    const page = filters.page || 1;
    const query: Record<string, any> = { deleted: false };

    if (filters.canReserve !== undefined) {
      query.canReserve = filters.canReserve;
    }
    if (filters.capacity !== undefined) {
      query.capacity = filters.capacity;
    }
    if (filters.openTime) {
      query['operatingHours.openTime'] = { $gte: filters.openTime };
    }
    if (filters.closeTime) {
      query['operatingHours.closeTime'] = { $lte: filters.closeTime };
    }

    const [results, total] = await Promise.all([
      this.resourceModel
        .find(query)
        .skip((page - 1) * this.ITEMS_PER_PAGE)
        .limit(this.ITEMS_PER_PAGE),
      this.resourceModel.countDocuments(query),
    ]);
    const totalPages = Math.ceil(total / this.ITEMS_PER_PAGE);
    return {
      data: results,
      meta: { pages: totalPages, page, total },
    };
  }
}
