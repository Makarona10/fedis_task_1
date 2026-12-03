import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { AcceptAdminDTO } from './dto/register.dto';
import { resObj } from 'src/common/helpers';
import { AuthService } from './auth.service';
import { UsersService } from 'src/users/users.service';
import { Request, Response } from 'express';
import { Payload } from './interfaces/payload.interface';
import { LocalAuthGuard } from './guards/jwt-local.guard';
import { AdminGuard } from './guards/admin.guard';
import { Public } from 'src/common/decorators/public.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiResponse,
  ApiProperty,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

class LoginResponseDto {
  @ApiProperty()
  access_token: string;

  @ApiProperty()
  refresh_token: string;
}

@ApiTags('auth')
@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('register')
  @ApiOperation({
    summary: 'Register a new user',
    description: 'Creates a new customer account with email and password',
  })
  @ApiBody({ type: RegisterDto, description: 'User registration data' })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    schema: {
      example: {
        statusCode: 201,
        message: 'User Registered Successfully',
        data: null,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed',
  })
  @ApiResponse({
    status: 409,
    description: 'Email already exists',
  })
  async register(@Body() body: RegisterDto) {
    const result = await this.authService.register(body);
    return resObj(201, 'User Registered Successfully', result);
  }

  @Post('admin/register')
  @ApiOperation({ summary: 'Register a new admin' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({
    status: 201,
    description: 'Admin registered successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed',
  })
  @ApiResponse({
    status: 400,
    description: 'Email already exists',
  })
  async adminRegister(@Body() body: RegisterDto) {
    const result = await this.authService.register(body, 'ADMIN');
    return resObj(201, 'Admin Registered Successfully', result);
  }

  @Throttle({ default: { ttl: 60000, limit: 5 } })
  @Post('login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(200)
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: LoginResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async login(
    @Req() req: Request & { user: Payload },
    @Res({ passthrough: true }) res: Response,
  ) {
    const response = await this.authService.login(req.user as Payload, res);
    return resObj(200, 'Login successfully', response);
  }

  @Throttle({ default: { ttl: 60000, limit: 3 } })
  @Post('admin/login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(200)
  @ApiOperation({ summary: 'Admin login' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: LoginResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async adminLogin(
    @Req() req: Request & { user: Payload },
    @Res({ passthrough: true }) res: Response,
  ) {
    const response = await this.authService.login(req.user as Payload, res);
    return resObj(200, 'Login successfully', response);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Creates a new refresh access token' })
  @ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
    type: LoginResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async refreshToken(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refresh_token = req?.cookies['refresh_token'];
    if (!refresh_token) throw new UnauthorizedException('No refresh token');
    const user = await this.authService.decodeToken(refresh_token);
    if (!user) throw new UnauthorizedException('Invalid refresh token');
    const isValid = await this.authService.validateRefreshToken(refresh_token);
    if (!isValid) throw new UnauthorizedException('Invalid refresh token');

    return this.authService.login(user, res);
  }

  @Post('accept-admin')
  @UseGuards(AdminGuard)
  @ApiOperation({ summary: 'Accept an admin' })
  @ApiBody({ type: AcceptAdminDTO })
  @ApiResponse({ status: 200, description: 'Admin accepted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Access Denied' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async acceptAdmin(@Body() body: AcceptAdminDTO) {
    await this.usersService.acceptAdmin(body.email);
    return resObj(200, 'Admin accepted successfully');
  }
}
