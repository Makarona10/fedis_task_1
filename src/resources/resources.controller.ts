import { Controller, Get, Param, Query } from '@nestjs/common';
import { ResourcesService } from './resources.service';
import { resObj } from 'src/common/helpers';
import {
  CheckAvailabilityDTO,
  CheckSlotAvailabilityDTO,
  FilterResourcesDTO,
} from './dto/resources-admin.dto';

@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get('search/:name')
  async searchResource(
    @Param('name') name: string,
    @Query('page') page: number,
  ) {
    const resources = await this.resourcesService.searchResource(name, page);
    return resObj(200, 'Resource retrieved successfully', resources);
  }

  @Get('check-availability')
  async checkAvailability(@Query() filters: CheckAvailabilityDTO) {
    const result = await this.resourcesService.checkAvailability(
      filters.resourceId,
      filters.day,
    );
    return resObj(
      200,
      'Resources available slots retrieved successfully',
      result,
    );
  }

  @Get('check-slot')
  async checkSlotAvailability(@Query() filters: CheckSlotAvailabilityDTO) {
    const result = await this.resourcesService.checkSlotAvailability(
      filters.resourceId,
      filters.day,
      filters.from,
      filters.to,
    );
    return resObj(
      200,
      'Resource slot availability retrieved successfully',
      result,
    );
  }

  @Get('filter')
  async filterResources(@Query() filters: FilterResourcesDTO) {
    const resources = await this.resourcesService.filterResources(filters);
    return resObj(200, 'Resources filtered successfully', resources);
  }

  @Get(':id')
  async getResource(id: string) {
    const resource = await this.resourcesService.getResource(id);
    return resObj(200, 'Resource retrieved successfully', resource);
  }
}
