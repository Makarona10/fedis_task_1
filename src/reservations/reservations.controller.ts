import {
  Body,
  Controller,
  Get,
  HttpCode,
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
import { Request } from 'express';
import {
  GetAllReservationsDTO,
  FilterReservationsDTO,
  FilterReservationsByDateDTO,
  CreateReservationDTO,
} from './dto/reservations.dto';
import { Payload } from 'src/auth/interfaces/payload.interface';
import { LocalAuthGuard } from 'src/auth/guards/jwt-local.guard';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Get('all')
  @HttpCode(200)
  @ApiOperation({ summary: 'Retrieve all reservations to an admin' })
  @ApiResponse({
    status: 200,
    description: 'Returns a page of reservations',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
  @UseGuards(AdminGuard)
  async getAllReservations(@Query() filters: GetAllReservationsDTO) {
    const reservations = await this.reservationsService.getAllReservations(
      filters.page,
    );
    return resObj(200, 'Reservations retrieved successfully', reservations);
  }

  @Get('me')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Retrieve reservations belongs to authenticated user',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns a page of user reservations',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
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
  @HttpCode(200)
  @ApiOperation({
    summary: 'Retrieves filtered reservations belonging to authenticated user',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns a page of filtered user reservations',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
  async filterReservationsByStatus(@Query() filters: FilterReservationsDTO) {
    const reservations =
      await this.reservationsService.filterReservationsByStatus(filters);
    return resObj(200, 'Reservations filtered successfully', reservations);
  }

  @Get('filter-by-date')
  @UseGuards(AdminGuard)
  @HttpCode(200)
  @ApiOperation({
    summary:
      'Retrieves reservations belonging to authenticated user in a specific date range',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns a page of user reservations in a specific date range',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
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
  @HttpCode(200)
  @ApiOperation({ summary: 'Cancel a user reservation' })
  @ApiResponse({
    status: 200,
    description: 'Reservation cancelled successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
  @ApiResponse({
    status: 404,
    description: 'Returns not found error if reservation does not exist',
  })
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
  @HttpCode(200)
  @ApiOperation({ summary: 'Cancel a user reservation' })
  @ApiResponse({
    status: 201,
    description: 'Reservation created successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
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
  @HttpCode(200)
  @ApiOperation({ summary: 'Retrieve details of a user reservation' })
  @ApiResponse({
    status: 201,
    description: 'Reservation retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
  async getReservationDetails(@Param('id') id: string) {
    const reservation =
      await this.reservationsService.getReservationDetails(id);
    return resObj(200, 'Reservation retrieved successfully', reservation);
  }
}
