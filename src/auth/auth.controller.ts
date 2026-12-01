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
import { resObj } from 'src/common/helpers';
import { AuthService } from './auth.service';
import { Request, Response } from 'express';
import { Payload } from './interfaces/payload.interface';
import { LocalAuthGuard } from './guards/jwt-local.guard';
import { Public } from 'src/common/decorators/public.decorator';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiResponse,
  ApiProperty,
} from '@nestjs/swagger';

class LoginResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  access_token: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  refresh_token: string;
}

@ApiTags('auth')
@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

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
  @ApiOperation({
    summary: 'Register a new admin',
    description: 'Creates a new admin account (restricted)',
  })
  @ApiBody({ type: RegisterDto, description: 'Admin registration data' })
  @ApiResponse({
    status: 201,
    description: 'Admin registered successfully',
    schema: {
      example: {
        statusCode: 201,
        message: 'Admin Registered Successfully',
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
  async adminRegister(@Body() body: RegisterDto) {
    const result = await this.authService.register(body, 'ADMIN');
    return resObj(201, 'Admin Registered Successfully', result);
  }

  @Post('login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(200)
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticates a user and returns access and refresh tokens',
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid credentials',
  })
  async login(
    @Req() req: Request & { user: Payload },
    @Res({ passthrough: true }) res: Response,
  ) {
    const response = await this.authService.login(req.user as Payload, res);
    return resObj(200, 'Login successfully', response);
  }

  @Post('admin/login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(200)
  @ApiOperation({
    summary: 'Admin login',
    description: 'Authenticates an admin and returns access and refresh tokens',
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid credentials',
  })
  async adminLogin(
    @Req() req: Request & { user: Payload },
    @Res({ passthrough: true }) res: Response,
  ) {
    const response = await this.authService.login(req.user as Payload, res);
    return resObj(200, 'Login successfully', response);
  }

  @Post('refresh')
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Obtains a new access token using the refresh token cookie',
  })
  @ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid or missing refresh token',
  })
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
}
