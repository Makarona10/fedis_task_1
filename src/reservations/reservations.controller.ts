import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { resObj } from 'src/common/helpers';
import { AdminGuard } from 'src/auth/guards/admin.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Request } from 'express';
import {
  GetAllReservationsDTO,
  FilterReservationsDTO,
  FilterReservationsByDateDTO,
  CreateReservationDTO,
} from './dto/reservations.dto';
import { Payload } from 'src/auth/interfaces/payload.interface';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Get('all')
  @UseGuards(AdminGuard)
  async getAllReservations(@Query() filters: GetAllReservationsDTO) {
    const reservations = await this.reservationsService.getAllReservations(
      filters.page,
    );
    return resObj(200, 'Reservations retrieved successfully', reservations);
  }

  @Get('me')
  async getUserReservations(
    @Req() req: Request & { user: { id: string } },
    @Query('page') page: number = 1,
  ) {
    const reservations = await this.reservationsService.getUserReservations(
      req.user.id,
      page,
    );
    return resObj(
      200,
      'User reservations retrieved successfully',
      reservations,
    );
  }

  @Get('filter')
  @UseGuards(AdminGuard)
  async filterReservationsByStatus(@Query() filters: FilterReservationsDTO) {
    const reservations =
      await this.reservationsService.filterReservationsByStatus(filters);
    return resObj(200, 'Reservations filtered successfully', reservations);
  }

  @Get('filter-by-date')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async filterReservationsByDate(
    @Query() filters: FilterReservationsByDateDTO,
  ) {
    const reservations =
      await this.reservationsService.filterReservationsByDate(filters);
    return resObj(
      200,
      'Reservations filtered by date successfully',
      reservations,
    );
  }

  @Patch('cancel/:id')
  async cancelReservation(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
  ) {
    const reservation = await this.reservationsService.cancelReservation(
      id,
      req.user.id,
    );
    return resObj(200, 'Reservation cancelled successfully', reservation);
  }

  @Post()
  async createReservation(
    @Req() request: Request,
    @Body() body: CreateReservationDTO,
  ) {
    const user = request.user as Payload;
    const reservation = await this.reservationsService.createReservation(
      user.id,
      body,
    );
    return resObj(201, 'Slot has been reserved successfully', reservation);
  }

  @Get(':id')
  async getReservationDetails(@Param('id') id: string) {
    const reservation =
      await this.reservationsService.getReservationDetails(id);
    return resObj(200, 'Reservation retrieved successfully', reservation);
  }
}
