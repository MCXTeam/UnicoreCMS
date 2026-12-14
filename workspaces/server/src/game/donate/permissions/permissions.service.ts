import { assertServerPermission } from 'src/admin/roles/guards/permisson.guard';
import { assertDonateWebPerms } from 'src/admin/roles/grant';
import { assertFieldAccess } from 'src/admin/roles/field-permissions';
import { assertServerEntitiesOrGlobal, assertServerListOrGlobal } from 'src/admin/roles/server-scope';
import { NumberSortInput, debitUserBalance, MomentWrapper, remainingSeconds } from '@common';
import { events } from 'unicore-api';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/admin/users/entities/user.entity';
import { EventsService } from 'src/events/events.service';
import { HistoryType } from 'src/game/cabinet/history/enums/history-type.enum';
import { HistoryService } from 'src/game/cabinet/history/history.service';
import { Server } from 'src/game/servers/entities/server.entity';
import { IssuanceService } from 'src/game/servers/rcon/issuance.service';
import { In, Not, Repository } from 'typeorm';
import { Period } from '../entities/period.entity';
import { GroupKit } from '../groups/entities/group-kit.entity';
import { kitsForServer, kitsWithAllImages } from '../groups/kit-shape';
import { GiveDonatePermInput } from './dto/give-donate-perm.input';
import { PermissionBuyInput } from './dto/permission-buy.input';
import { PermissionInput } from './dto/permission.input';
import { DonatePermission } from './entities/donate-permission.entity';
import { DonateWebRoleService } from '../web-role.service';
import { UsersDonatePermission } from './entities/user-permission.entity';
import { PermissionType } from './enums/permission-type.enum';
import _ from 'lodash';
import { ConfigField } from 'src/admin/config/config.enum';
import { ConfigService } from 'src/admin/config/config.service';
import { configFieldNumber } from 'src/admin/config/config.utils';
import { currencyUtils, SystemCurrency } from 'src/common/utils/currencyUtils';
import { runAfterCommit } from 'src/common/utils/transaction';
import { Transactional } from 'typeorm-transactional';

const WEB_SCOPE = 'panel.donate.permissions.web';

export interface PermissionQuote {
  permission: DonatePermission;
  server: Server;
  period: Period;
  realCost: number;
  virtualCost: number;
}

@Injectable()
export class DonatePermissionsService {
  constructor(
    private configService: ConfigService,
    private eventsService: EventsService,
    private historyService: HistoryService,
    private issuanceService: IssuanceService,
    @Inject('moment')
    private moment: MomentWrapper,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(UsersDonatePermission)
    private userPermissionsRepository: Repository<UsersDonatePermission>,
    @InjectRepository(DonatePermission)
    private donatePermissionsRepository: Repository<DonatePermission>,
    private webRoles: DonateWebRoleService,
    @InjectRepository(Server)
    private serversRepository: Repository<Server>,
    @InjectRepository(Period)
    private periodsRepository: Repository<Period>,
    @InjectRepository(GroupKit)
    private groupKitsRepository: Repository<GroupKit>,
  ) {}

  async find(relations: string[] = [], allowed: string[] | null = null): Promise<DonatePermission[]> {
    const permissions = await this.donatePermissionsRepository.find({ relations });

    if (!allowed) return permissions;

    return permissions.filter(
      (permission) => !(permission.servers || []).length || (permission.servers || []).some((server) => allowed.includes(server.id)),
    );
  }

  me(user: User): Promise<UsersDonatePermission[]> {
    return this.userPermissionsRepository.findBy({ user: { uuid: user.uuid } });
  }

  udpByUUID(uuid: string): Promise<UsersDonatePermission[]> {
    return this.userPermissionsRepository.findBy({ user: { uuid } });
  }

  grantOf(id: number, user: User): Promise<UsersDonatePermission | null> {
    return this.userPermissionsRepository.findOne({
      where: { id, user: { uuid: user.uuid } },
      relations: ['user', 'server', 'permission'],
    });
  }

  private findGrant(user: User, server: Server, permission: DonatePermission): Promise<UsersDonatePermission | null> {
    const scope = permission.type == PermissionType.Web || !server ? null : { id: server.id };

    return this.userPermissionsRepository.findOne({
      where: {
        user: { uuid: user.uuid },
        server: scope,
        permission: { id: permission.id },
      },
      relations: ['user'],
      lock: { mode: 'pessimistic_write' },
    });
  }

  @Transactional()
  async give(user: User, server: Server, permission: DonatePermission, period: Period, actor?: User) {
    await this.webRoles.lockUsers([user.uuid]);
    permission = await this.webRoles.assertPermissionGrant(permission.id, actor, true);
    const userPermission = await this.findGrant(user, server, permission);

    if (userPermission && !userPermission.expired) throw new BadRequestException();

    const from = userPermission?.expired && userPermission.expired > new Date() ? this.moment(userPermission.expired) : this.moment();
    const expired = period.expire ? from.utc().add(period.expire, 'seconds').toDate() : null;

    return this.grant(userPermission, user, server, permission, expired, period.expire || 0);
  }

  @Transactional()
  async giveUntil(user: User, server: Server, permission: DonatePermission, until: Date | null) {
    await this.webRoles.lockUsers([user.uuid]);
    permission = await this.webRoles.assertPermissionGrant(permission.id, undefined, true);
    const userPermission = await this.findGrant(user, server, permission);

    if (userPermission && (!userPermission.expired || userPermission.expired > new Date()))
      throw new BadRequestException('У получателя уже есть эта привилегия');

    return this.grant(userPermission, user, server, permission, until, remainingSeconds(until));
  }

  private async grant(
    existing: UsersDonatePermission | null,
    user: User,
    server: Server,
    permission: DonatePermission,
    expired: Date | null,
    seconds: number,
  ) {
    const userPermission = existing || new UsersDonatePermission();

    userPermission.expired = expired;
    userPermission.permission = { id: permission.id } as DonatePermission;
    userPermission.user = { uuid: user.uuid } as User;

    if (permission.type != PermissionType.Web) userPermission.server = { id: server.id } as Server;

    const saved = await this.userPermissionsRepository.save(userPermission);

    saved.permission = permission;
    saved.server = server;

    if (permission.type != PermissionType.Web) {
      if (this.issuanceService.isRcon(server)) {
        await this.issuanceService.deliverPermission(
          { username: user.username, uuid: user.uuid },
          server,
          { name: permission.name, perms: permission.perms },
          seconds,
        );
      }

      runAfterCommit(() => this.eventsService.emitKernel('give_permission', saved, server?.id));
    }

    runAfterCommit(() =>
      events().emit('donate.permission.granted', {
        uuid: user.uuid,
        serverId: String(server?.id ?? ''),
        permissionId: permission.id,
        seconds,
      }),
    );

    await this.webRoles.grantForPermission(user.uuid, permission.id);

    return saved;
  }

  @Transactional()
  async giveByDTO(input: GiveDonatePermInput, actor?: User) {
    let server: Server | null = null;
    const user = await this.usersRepository.findOneBy({ uuid: input.user_uuid });
    const permission = await this.donatePermissionsRepository.findOneBy({ id: input.permission_id });
    const period = await this.periodsRepository.findOneBy({ id: input.period_id });

    if (input.server_id) {
      server = await this.serversRepository.findOneBy({ id: input.server_id });
      if (!server) throw new NotFoundException();
    }

    if (!user || !permission || !period) throw new NotFoundException();

    if (permission.type != PermissionType.Web && !server) throw new BadRequestException();

    await this.give(user, server, permission, period, actor);
  }

  @Transactional()
  async take(id: number, request?: any) {
    const udp = await this.userPermissionsRepository.findOne({ where: { id }, relations: ['user', 'server'] });
    if (!udp) throw new NotFoundException();

    await this.webRoles.lockUsers([udp.user.uuid]);
    if (request) await assertServerPermission(request, 'panel.users.donate', udp.server?.id);
    if (request?.user) await this.webRoles.assertPermissionGrant(udp.permission.id, request.user, true);

    await this.userPermissionsRepository.remove(udp);
    await this.webRoles.revokePermissionRole(udp.user.uuid, udp.permission.id);

    runAfterCommit(() =>
      events().emit('donate.permission.revoked', {
        uuid: udp.user.uuid,
        serverId: String(udp.server?.id ?? ''),
        permissionId: udp.permission.id,
        reason: 'revoked',
      }),
    );

    if (udp.permission.type != PermissionType.Web) {
      runAfterCommit(() => this.eventsService.emitKernel('take_permission', udp, udp.server?.id));

      if (this.issuanceService.isRcon(udp.server)) {
        await this.issuanceService.removePermission({ username: udp.user.username, uuid: udp.user.uuid }, udp.server, {
          name: udp.permission.name,
          perms: udp.permission.perms,
        });
      }
    }
  }

  async quote(user: User, input: PermissionBuyInput): Promise<PermissionQuote> {
    const cfg = await this.configService.load();
    const permission = await this.findOne(input.permission, ['servers', 'periods']);
    const server = permission?.servers?.find((server) => server.id == input.server);
    const period = permission?.periods?.find((period) => period.id == input.period);

    if (!permission || !period || !(server || permission.type == PermissionType.Web)) throw new NotFoundException();

    await this.webRoles.assertPermissionGrant(input.permission);

    const price = currencyUtils.roundByType(
      currencyUtils.saleApply(permission.price, permission.sale) * period.multiplier,
      SystemCurrency.REAL,
    );
    let virtual_sale = currencyUtils.roundByType(
      input.use_virtual && cfg[ConfigField.DonatePermsVirtualUse] && permission.virtual_percent !== 0
        ? (price / 100) * (permission.virtual_percent ?? configFieldNumber(cfg, ConfigField.VirtualPercent))
        : 0,
      SystemCurrency.VIRTAUL,
    );

    if (virtual_sale >= user.virtual) virtual_sale = user.virtual;

    return {
      permission,
      server,
      period,
      realCost: currencyUtils.roundByType(price - virtual_sale, SystemCurrency.REAL),
      virtualCost: currencyUtils.roundByType(virtual_sale, SystemCurrency.VIRTAUL),
    };
  }

  @Transactional()
  async buy(user: User, ip: string, input: PermissionBuyInput) {
    const { permission, server, period, realCost, virtualCost } = await this.quote(user, input);

    await debitUserBalance(this.usersRepository, user.uuid, realCost, virtualCost);

    user.real = currencyUtils.roundByType(user.real - realCost, SystemCurrency.REAL);
    user.virtual = currencyUtils.roundByType(user.virtual - virtualCost, SystemCurrency.VIRTAUL);

    await this.give(user, server, permission, period);
    await this.historyService.create(HistoryType.DonatePermissionPurchase, ip, user, permission, server, period, {
      real: realCost,
      virtual: virtualCost,
    });
  }

  async findByServer(id: string) {
    const perms = (
      await this.donatePermissionsRepository
        .createQueryBuilder('perm')
        .leftJoinAndSelect('perm.periods', 'periods')
        .leftJoinAndSelect('perm.servers', 'servers')
        .leftJoinAndSelect('perm.kits', 'kits')
        .leftJoinAndSelect('kits.servers', 'kit_servers')
        .leftJoinAndSelect('kit_servers.server', 'kit_server')
        .where('perm.hidden = :hidden', { hidden: false })
        .andWhere('perm.purchasable = :purchasable', { purchasable: true })
        .orderBy({ 'perm.priority': 'ASC', 'perm.id': 'ASC' })
        .getMany()
    ).filter((perm) => perm.servers.find((srv) => srv.id == id) || perm.type == PermissionType.Web);

    return _(
      perms
        .filter((group) => group.periods.length)
        .map((perms) =>
          Object.assign(perms, {
            periods: _.orderBy(perms.periods, ['multiplier'], ['asc']),
            kits: kitsForServer(perms.kits, id),
          }),
        ),
    )
      .orderBy(['priority', 'id'], ['asc', 'asc'])
      .value();
  }

  async findByServerUC(id: string) {
    const perms = (
      await this.donatePermissionsRepository
        .createQueryBuilder('perm')
        .leftJoinAndSelect('perm.periods', 'periods')
        .leftJoinAndSelect('perm.servers', 'servers')
        .leftJoinAndSelect('perm.kits', 'kits')
        .leftJoinAndSelect('kits.servers', 'kit_servers')
        .leftJoinAndSelect('kit_servers.server', 'kit_server')
        .where({ type: Not(PermissionType.Web) })
        .orderBy({ 'perm.priority': 'ASC', 'perm.id': 'ASC' })
        .getMany()
    ).filter((perm) => perm.servers.find((srv) => srv.id == id) || perm.type == PermissionType.Web);

    return perms
      .filter((perm) => perm.periods.length)
      .map((perm) => Object.assign(perm, { kits: kitsWithAllImages(perm.kits) }));
  }

  // For UnicoreConnect
  async findByUserAndServer(server: string, user: string) {
    const permissions = await this.userPermissionsRepository.find({
      where: {
        server: { id: server },
        permission: { type: Not(PermissionType.Web) },
        user: { uuid: user },
      },
      relations: ['user', 'permission'],
    });

    return permissions;
  }

  findOne(id: number, relations?: string[]): Promise<DonatePermission> {
    return this.donatePermissionsRepository.findOne({ where: { id }, relations });
  }

  async sort(input: NumberSortInput) {
    const servers = await this.donatePermissionsRepository.findBy({ id: In(input.items.map((srv) => srv.id)) });

    return this.donatePermissionsRepository.save(
      servers.map((donp) => {
        const updatedSort = input.items.find((dp) => dp.id == donp.id);

        if (updatedSort) return { ...donp, priority: updatedSort.priority };

        return donp;
      }),
    );
  }

  @Transactional()
  async create(input: PermissionInput, request?: any) {
    await assertFieldAccess('donate_permission', input, null, request);
    await assertServerListOrGlobal(request, 'panel.donate.permissions.create', WEB_SCOPE, input.servers);
    const perm = new DonatePermission();

    perm.name = input.name;
    perm.type = input.type;
    perm.description = input.description;
    perm.purchasable = input.purchasable ?? perm.purchasable ?? true;
    perm.price = perm.purchasable ? currencyUtils.roundByType(input.price, SystemCurrency.REAL) : 0;
    perm.sale = input.sale;
    perm.virtual_percent = input.virtual_percent;
    perm.referal_percent = input.referal_percent ?? null;
    perm.hidden = input.hidden === true;
    perm.giftable = input.giftable !== false;
    perm.regiftable = input.regiftable !== false;

    perm.periods = await this.periodsRepository.findBy({
      id: In(input.periods),
    });

    perm.perms = [];
    perm.servers = [];
    perm.web_perms = [];
    perm.web_role = (await this.webRoles.resolveWebRole(input.web_role_id, request)) ?? null;
    perm.kits = [];
    perm.servers = [];

    switch (input.type) {
      case PermissionType.Game:
        perm.perms = input.perms;
        perm.servers = await this.serversRepository.findBy({
          id: In(input.servers),
        });
        break;
      case PermissionType.Web:
        await assertDonateWebPerms(input.web_perms, request);
        perm.web_perms = input.web_perms;
        perm.web_role = (await this.webRoles.resolveWebRole(input.web_role_id, request)) ?? null;
        break;
      case PermissionType.Kit:
        perm.perms = input.perms;
        perm.kits = await this.groupKitsRepository.findBy({
          id: In(input.kits),
        });
        perm.servers = await this.serversRepository.findBy({
          id: In(input.servers),
        });
        break;
    }

    return this.donatePermissionsRepository.save(perm);
  }

  @Transactional()
  async update(id: number, input: PermissionInput, request?: any) {
    await this.webRoles.lockUsers(await this.webRoles.affectedUsers('permission', [id]));
    const perm = await this.donatePermissionsRepository.findOne({ where: { id }, relations: ['servers', 'web_role'], lock: { mode: 'pessimistic_write' } });

    if (!perm) {
      throw new NotFoundException();
    }

    await assertFieldAccess('donate_permission', input, perm, request);
    await assertServerListOrGlobal(
      request,
      'panel.donate.permissions.update',
      WEB_SCOPE,
      input.servers,
      (perm.servers || []).map((server) => server.id),
    );

    perm.name = input.name;
    perm.description = input.description;
    perm.purchasable = input.purchasable ?? perm.purchasable ?? true;
    perm.price = perm.purchasable ? currencyUtils.roundByType(input.price, SystemCurrency.REAL) : 0;
    perm.sale = input.sale;
    perm.virtual_percent = input.virtual_percent;
    perm.referal_percent = input.referal_percent ?? null;
    perm.hidden = input.hidden === true;
    perm.giftable = input.giftable !== false;
    perm.regiftable = input.regiftable !== false;

    perm.periods = await this.periodsRepository.findBy({
      id: In(input.periods),
    });

    const currentWebPerms = perm.web_perms || [];

    perm.perms = [];
    perm.servers = [];
    perm.web_perms = [];
    if (input.web_role_id !== undefined)
      perm.web_role = await this.webRoles.resolveWebRole(input.web_role_id, request, perm.web_role?.id);
    perm.kits = [];
    perm.servers = [];

    switch (input.type) {
      case PermissionType.Game:
        perm.perms = input.perms;
        perm.servers = await this.serversRepository.findBy({
          id: In(input.servers),
        });
        break;
      case PermissionType.Web:
        await assertDonateWebPerms(input.web_perms, request, currentWebPerms);
        perm.web_perms = input.web_perms;
        break;
      case PermissionType.Kit:
        perm.perms = input.perms;
        perm.kits = await this.groupKitsRepository.findBy({
          id: In(input.kits),
        });
        perm.servers = await this.serversRepository.findBy({
          id: In(input.servers),
        });
        break;
    }

    const saved = await this.donatePermissionsRepository.save(perm);

    await this.webRoles.syncPermission(id);
    return saved;
  }

  @Transactional()
  async remove(id: number, request?: any) {
    await this.webRoles.lockUsers(await this.webRoles.affectedUsers('permission', [id]));
    const perm = await this.donatePermissionsRepository.findOne({ where: { id }, relations: ['servers', 'web_role'], lock: { mode: 'pessimistic_write' } });

    if (!perm) {
      throw new NotFoundException();
    }

    await assertServerEntitiesOrGlobal(request, 'panel.donate.permissions.delete', WEB_SCOPE, [perm]);

    if (request?.user) await this.webRoles.assertPermissionGrant(id, request.user, true);

    const affected = await this.webRoles.affectedUsers('permission', [id]);
    const removed = await this.donatePermissionsRepository.remove(perm);

    await this.webRoles.syncUsers(affected);
    return removed;
  }

  @Transactional()
  async removeMany(ids: number[], request?: any) {
    await this.webRoles.lockUsers(await this.webRoles.affectedUsers('permission', ids));
    const perms = await this.donatePermissionsRepository.find({
      where: {
        id: In(ids),
      },
      relations: ['servers'],
    });

    await assertServerEntitiesOrGlobal(request, 'panel.donate.permissions.delete.many', WEB_SCOPE, perms);

    if (request?.user)
      for (const record of perms) await this.webRoles.assertPermissionGrant(record.id, request.user, true);

    const affected = await this.webRoles.affectedUsers('permission', ids);
    const removed = await this.donatePermissionsRepository.remove(perms);

    await this.webRoles.syncUsers(affected);
    return removed;
  }
}
