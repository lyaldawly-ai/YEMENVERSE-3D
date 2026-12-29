import { UnauthorizedException, ForbiddenException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const mockPrisma: any = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };
  const mockJwt: any = {
    sign: jest.fn(() => 'signed-jwt-token'),
  };
  const mockAudit: any = {
    log: jest.fn(),
  };

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(mockPrisma, mockJwt, mockAudit);
  });

  it('registers a new user with USER role and never returns passwordHash', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue({
      id: 'u1',
      fullName: 'Test User',
      email: 'test@yemenverse.ye',
      role: 'USER',
      isActive: true,
      createdAt: new Date(),
    });

    const result = await service.register({
      fullName: 'Test User',
      email: 'test@yemenverse.ye',
      password: 'Password123',
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect((result.user as any).passwordHash).toBeUndefined();
    expect(mockPrisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ role: 'USER' }),
      }),
    );
  });

  it('rejects duplicate email registration with ConflictException', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing' });
    await expect(
      service.register({
        fullName: 'Dup',
        email: 'dup@yemenverse.ye',
        password: 'Password123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects login for disabled accounts with ForbiddenException', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'u2',
      email: 'disabled@yemenverse.ye',
      passwordHash: await bcrypt.hash('Pass@123', 4),
      role: 'USER',
      isActive: false,
    });

    await expect(
      service.login({ email: 'disabled@yemenverse.ye', password: 'Pass@123' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects login with invalid password with UnauthorizedException', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'u3',
      email: 'user@yemenverse.ye',
      passwordHash: await bcrypt.hash('CorrectPass', 4),
      role: 'USER',
      isActive: true,
    });

    await expect(
      service.login({ email: 'user@yemenverse.ye', password: 'WrongPass' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
