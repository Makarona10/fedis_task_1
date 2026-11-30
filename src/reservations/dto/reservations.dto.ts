import { IsString, IsOptional, IsNumber, Min, IsEnum, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';
import { RESERVATION_STATUS } from '../schemas/reservation.schema';

export class GetAllReservationsDTO {
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => (value ? Number(value) : 1))
  page: number = 1;
}

export class FilterReservationsDTO {
  @IsOptional()
  @IsEnum(RESERVATION_STATUS)
  status: RESERVATION_STATUS;

  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => (value ? Number(value) : 1))
  page: number = 1;
}

export class FilterReservationsByDateDTO {
  @IsString()
  @IsOptional()
  startTime?: string;

  @IsString()
  @IsOptional()
  endTime?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => (value ? Number(value) : 1))
  page: number = 1;
}

export class CreateReservationDTO {
  @IsString()
  @IsNotEmpty()
  resourceId: string;

  @IsString()
  @IsNotEmpty()
  day: string;

  @IsString()
  @IsNotEmpty()
  from: string;

  @IsString()
  @IsNotEmpty()
  to: string;
}
