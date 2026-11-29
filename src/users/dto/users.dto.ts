import { IsString, IsNotEmpty, IsBoolean } from 'class-validator';

export class UpdateUserProfileDTO {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;
}

export class ToggleUserStatusDTO {
  @IsBoolean()
  isActive: boolean;
}
