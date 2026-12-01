import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    description: 'User first name',
    example: 'Ahmed',
    minLength: 1,
    maxLength: 32,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(32)
  firstName: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Abdelnaby',
    minLength: 1,
    maxLength: 25,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(25)
  lastName: string;

  @ApiProperty({
    description: 'User email address',
    example: 'ahmedabdelnaby@domain.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description:
      'User password (min 8 chars, at least 1 uppercase, 1 lowercase, 1 number)',
    example: 'Stronpassword1',
    minLength: 8,
    maxLength: 30,
  })
  @IsString()
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d!@#$%^&*]{8,30}$/, {
    message:
      'Password must contain at least 1 upper-case character, one number, and must be 8 digits at least',
  })
  password: string;
}

export class AcceptAdminDTO {
  @ApiProperty({
    description: 'Email of the admin',
    example: 'admin@domain.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
