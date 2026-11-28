import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ResourcesService } from './resources.service';
import { resObj } from 'src/common/helpers';
import { IsUserActiveGuard } from 'src/auth/guards/is-user-active.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard, IsUserActiveGuard)
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get(':id')
  async getResource(id: string) {
    const resource = await this.resourcesService.getResource(id);
    return resObj(200, 'Resource retrieved successfully', resource);
  }

  @Get('search/:name')
  async searchResource(@Param('name') name: string) {
    const resources = await this.resourcesService.searchResource(name);
    return resObj(200, 'Resource retrieved successfully', resources);
  }
}
