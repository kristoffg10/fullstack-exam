import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class EmployeeDto {
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  name: string;

  @IsEmail()
  @MaxLength(255)
  email: string;

  // MinLength(2) so short department codes like "HR" are valid (was 8 before).
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  department: string;

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  role: string;

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password: string;
}
