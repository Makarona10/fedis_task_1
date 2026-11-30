import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsNumber,
  IsOptional,
  Min,
  IsBoolean,
} from 'class-validator';
import { OperatingHours, ResourceType } from '../schemas/resource.schema';
import { Transform } from 'class-transformer';

export class GetAllResourcesAdminDTO {
  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => (value ? value : 1))
  page: number = 1;

  @IsOptional()
  @Transform(({ value }) => (value ? value : 'desc'))
  dateOrder: 'asc' | 'desc' = 'desc';
}

export class SearchResourcesAdminDTO extends GetAllResourcesAdminDTO {
  @IsString()
  name: string;
}

export class FilterResourcesAdminDTO extends GetAllResourcesAdminDTO {
  @IsNumber()
  @Min(1)
  @IsOptional()
  capacity: number;

  @IsOptional()
  type: ResourceType;

  @IsBoolean()
  canReserve: boolean;
}

export class FilterResourcesDTO extends GetAllResourcesAdminDTO {
  @IsOptional()
  @IsBoolean()
  canReserve?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(1)
  capacity?: number;

  @IsOptional()
  @IsString()
  openTime?: string;

  @IsOptional()
  @IsString()
  closeTime?: string;
}

export class UpdateResourceDTO {
  @IsNumber()
  @IsNotEmpty()
  capacity: number;

  type: ResourceType;

  @IsOptional()
  @IsBoolean()
  canReserve: boolean;

  @IsString()
  @MaxLength(1024)
  description: string;

  @IsNotEmpty()
  operatingHours: OperatingHours;
}

export class CreateResourceDTO extends UpdateResourceDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(16)
  name: string;
}

export class CheckAvailabilityDTO {
  @IsString()
  @IsNotEmpty()
  resourceId: string;

  @IsString()
  @IsNotEmpty()
  day: string;
}

export class CheckSlotAvailabilityDTO {
  @IsString()
  @IsNotEmpty()
  from: string;

  @IsString()
  @IsNotEmpty()
  to: string;

  @IsString()
  @IsNotEmpty()
  resourceId: string;

  @IsString()
  @IsNotEmpty()
  day: string;
}
