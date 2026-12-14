import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Repository, SelectQueryBuilder } from 'typeorm';
import {
  AUDIT_USER_TYPE,
  AuditClassName,
  Permission,
  auditActions,
  auditClassKey,
  auditClassPermission,
  auditClasses,
} from 'unicore-common';
import { AUDIT_DEFAULT_LIMIT, AUDIT_MAX_LIMIT, AuditLog, FilterOperator, Paginated, PaginateQuery, filterValues, paginate } from '@common';
import { matchPermission } from '../roles/guards/permisson.guard';
import { User } from '../users/entities/user.entity';

@Injectable()
export class LogsService {
  constructor(
    @InjectRepository(AuditLog)
    private auditRepository: Repository<AuditLog>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async allowedClasses(request: unknown): Promise<AuditClassName[]> {
    const allowed: AuditClassName[] = [];

    for (const value of auditClasses())
      if (await matchPermission([auditClassPermission(value) as Permission], request)) allowed.push(value);

    return allowed;
  }

  actions() {
    return auditActions();
  }

  async classes(request: unknown): Promise<{ id: AuditClassName; labelKey: string }[]> {
    const allowed = await this.allowedClasses(request);

    return allowed.map((id) => ({ id, labelKey: auditClassKey(id) }));
  }

  async find(query: PaginateQuery, request: unknown, player?: string): Promise<Paginated<AuditLog>> {
    const allowed = await this.allowedClasses(request);
    const requested = this.requestedClasses(query, allowed);
    const builder = this.auditRepository.createQueryBuilder('audit').where({ class: In(requested) });

    this.applyPlayer(builder, player);

    const page = await paginate(query, builder, {
      sortableColumns: ['id', 'created', 'action', 'class', 'status', 'actorName', 'targetName'],
      searchableColumns: ['action', 'actorId', 'actorName', 'targetId', 'targetName', 'ip'],
      defaultSortBy: [['created', 'DESC']],
      defaultLimit: AUDIT_DEFAULT_LIMIT,
      maxLimit: AUDIT_MAX_LIMIT,
      filterableColumns: {
        action: [FilterOperator.EQ],
        status: [FilterOperator.EQ],
        actorId: [FilterOperator.EQ],
        targetId: [FilterOperator.EQ],
        created: [FilterOperator.GTE, FilterOperator.LTE, FilterOperator.BTW],
      },
    });

    await this.fillPlayerNames(page.data);

    return page;
  }

  private async fillPlayerNames(logs: AuditLog[]): Promise<void> {
    const unnamed = logs.filter((log) => log.targetType === AUDIT_USER_TYPE && log.targetId && !log.targetName);

    if (!unnamed.length) return;

    const users = await this.usersRepository.find({
      select: { uuid: true, username: true },
      where: { uuid: In([...new Set(unnamed.map((log) => log.targetId as string))]) },
    });
    const names = new Map(users.map((user) => [user.uuid, user.username]));

    for (const log of unnamed) log.targetName = names.get(log.targetId as string) ?? null;
  }

  private applyPlayer(builder: SelectQueryBuilder<AuditLog>, player?: string): void {
    const value = String(player ?? '').trim();

    if (!value) return;

    builder.andWhere(
      new Brackets((where) =>
        where
          .where('audit.actor_id = :player', { player: value })
          .orWhere('audit.target_id = :player', { player: value })
          .orWhere('audit.actor_name = :player', { player: value })
          .orWhere('audit.target_name = :player', { player: value }),
      ),
    );
  }

  private requestedClasses(query: PaginateQuery, allowed: AuditClassName[]): AuditClassName[] {
    const requested = filterValues(query, 'class') as AuditClassName[];

    if (!requested.length) return allowed;

    return requested.filter((value) => allowed.includes(value));
  }
}
