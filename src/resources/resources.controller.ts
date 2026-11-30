import {
  Controller,
  Get,
  NotImplementedException,
  Param,
  Query,
} from '@nestjs/common';
import { ResourcesService } from './resources.service';
import { resObj } from 'src/common/helpers';
import { FilterResourcesDTO } from './dto/resources-admin.dto';

@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get(':id')
  async getResource(id: string) {
    const resource = await this.resourcesService.getResource(id);
    return resObj(200, 'Resource retrieved successfully', resource);
  }

  @Get('search/:name')
  async searchResource(
    @Param('name') name: string,
    @Query('page') page: number,
  ) {
    const resources = await this.resourcesService.searchResource(name, page);
    return resObj(200, 'Resource retrieved successfully', resources);
  }

  @Get('check-availability')
  async checkAvailability(
    @Query('resourceId') resourceId: string,
    @Query('day') day: string,
  ) {
    throw new NotImplementedException('Would be implemented today');
    // const result = await this.resourcesService.checkAvailability(
    //   resourceId,
    //   new Date(day).toISOString().slice(0, 10),
    // );

    // return resObj(
    //   200,
    //   'Resources available slots retrieved successfully',
    //   result,
    // );
  }

  @Get('filter')
  async filterResources(@Query() filters: FilterResourcesDTO) {
    const resources = await this.resourcesService.filterResources(filters);
    return resObj(200, 'Resources filtered successfully', resources);
  }
}
