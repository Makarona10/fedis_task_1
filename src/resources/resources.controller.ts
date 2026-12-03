import { Controller, Get, HttpCode, Param, Query } from '@nestjs/common';
import { ResourcesService } from './resources.service';
import { resObj } from 'src/common/helpers';
import {
  CheckAvailabilityDTO,
  CheckSlotAvailabilityDTO,
  FilterResourcesDTO,
} from './dto/resources-admin.dto';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get('search/:name')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Retrieve reservations based on the resource name',
  })
  @ApiResponse({
    status: 200,
    description:
      'Returns a page of user reservations based on the resource name',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
  async searchResource(
    @Param('name') name: string,
    @Query('page') page: number,
  ) {
    const resources = await this.resourcesService.searchResource(name, page);
    return resObj(200, 'Resource retrieved successfully', resources);
  }

  @Get('check-availability')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Retrieve available slots for a specific resource on a given day',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns available slots for the specified resource and day',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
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
  @HttpCode(200)
  @ApiOperation({
    summary: 'Check if a specific slot in a specfic day is available or not',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the availability status of the specified slot',
  })
  @ApiResponse({
    status: 401,
    description: 'Returns unauthorized error to unauthorized users',
  })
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
