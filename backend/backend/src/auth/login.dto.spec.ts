import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { LoginDto } from './login.dto.js';

describe('LoginDto', () => {
  it('accepts a valid email and password that fit entity column limits', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'admin@example.com',
      password: 'password1',
    });
    const errors = await validate(dto);
    expect(errors).toEqual([]);
  });

  it('rejects an invalid email', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'not-an-email',
      password: 'password1',
    });
    const errors = await validate(dto);
    expect(errors.some((error) => error.property === 'email')).toBe(true);
  });

  it('rejects a password shorter than 8 characters', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'admin@example.com',
      password: 'short',
    });
    const errors = await validate(dto);
    expect(errors.some((error) => error.property === 'password')).toBe(true);
  });
});
