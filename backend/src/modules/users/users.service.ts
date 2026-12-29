import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateUserDto, UpdateUserDto } from './dto/users.dto';

const userSelect = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: userSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: userSelect });
    if (!user) throw new NotFoundException('المستخدم غير موجود.');
    return user;
  }

  async create(dto: CreateUserDto, actorId: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (existing) {
      throw new ConflictException('البريد الإلكتروني مستخدم مسبقاً.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        email: dto.email.toLowerCase().trim(),
        passwordHash,
        role: dto.role,
        isActive: true,
      },
      select: userSelect,
    });

    await this.auditLogs.log({
      actorId,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: created.id,
      details: `إنشاء مستخدم: ${created.email} بدور ${created.role}`,
    });

    return created;
  }

  async update(id: string, dto: UpdateUserDto, actorId: string) {
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target) throw new NotFoundException('المستخدم غير موجود.');

    if (id === actorId && dto.isActive === false) {
      throw new BadRequestException('لا يمكنك تعطيل حسابك الإداري الحالي.');
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        fullName: dto.fullName?.trim(),
        role: dto.role,
        isActive: dto.isActive,
      },
      select: userSelect,
    });

    await this.auditLogs.log({
      actorId,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: id,
      details: `تحديث المستخدم ${updated.email} (الدور: ${updated.role}, الحالة: ${updated.isActive ? 'نشط' : 'معطل'})`,
    });

    return updated;
  }

  async remove(id: string, actorId: string) {
    if (id === actorId) {
      throw new BadRequestException('لا يمكنك حذف حسابك الحالي.');
    }
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target) throw new NotFoundException('المستخدم غير موجود.');

    await this.prisma.user.delete({ where: { id } });
    await this.auditLogs.log({
      actorId,
      action: 'USER_DELETED',
      entityType: 'User',
      entityId: id,
      details: `حذف المستخدم: ${target.email}`,
    });

    return { message: 'تم حذف المستخدم بنجاح.' };
  }
}
