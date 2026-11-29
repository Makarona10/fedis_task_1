import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { resObj } from 'src/common/helpers';
import { AdminGuard } from 'src/auth/guards/admin.guard';
import { Request } from 'express';
import { UpdateUserProfileDTO, ToggleUserStatusDTO } from './dto/users.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  async getProfile(@Req() req: Request & { user: { id: string } }) {
    const user = await this.usersService.getUserProfile(req.user.id);
    return resObj(200, 'User profile retrieved successfully', user);
  }

  @Patch('update-profile')
  async updateProfile(
    @Req() req: Request & { user: { id: string } },
    @Body() body: UpdateUserProfileDTO,
  ) {
    const user = await this.usersService.updateUserProfile(req.user.id, body);
    return resObj(200, 'User profile updated successfully', user);
  }

  @Get('all')
  @UseGuards(AdminGuard)
  async getAllUsers(@Query('page') page: number = 1) {
    const users = await this.usersService.getAllUsers(page);
    return resObj(200, 'Users retrieved successfully', users);
  }

  @Get(':id')
  @UseGuards(AdminGuard)
  async getUserById(@Param('id') id: string) {
    const user = await this.usersService.getUserProfile(id);
    return resObj(200, 'User retrieved successfully', user);
  }

  @Patch(':id/status')
  @UseGuards(AdminGuard)
  async toggleUserStatus(
    @Param('id') id: string,
    @Body() body: ToggleUserStatusDTO,
  ) {
    const user = await this.usersService.toggleUserStatus(id, body.isActive);
    return resObj(200, 'User status updated successfully', user);
  }
}
