import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class AdminDto {
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  name: string;

  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  role: string;

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password: string;
}
