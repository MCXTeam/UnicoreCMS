import { assertServerPermission } from 'src/admin/roles/guards/permisson.guard';
import { assertDonateWebPerms } from 'src/admin/roles/grant';
import { assertFieldAccess } from 'src/admin/roles/field-permissions';
import { assertServerEntities, assertServerList } from 'src/admin/roles/server-scope';
import { assertUploadedFile, debitUserBalance, MomentWrapper, NumberSortInput, remainingSeconds, StorageManager } from '@common';
import { events } from 'unicore-api';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/admin/users/entities/user.entity';
import { EventsService } from 'src/events/events.service';
import { HistoryType } from 'src/game/cabinet/history/enums/history-type.enum';
import { HistoryService } from 'src/game/cabinet/history/history.service';
import { Server } from 'src/game/servers/entities/server.entity';
import { DonateWebRoleService } from '../../web-role.service';
import { IssuanceService } from 'src/game/servers/rcon/issuance.service';
import { In, Repository } from 'typeorm';
import { Period } from '../../entities/period.entity';
import { GiveDonateGroupInput } from '../dto/give-donate-group.input';
import { GroupBuyInput } from '../dto/group-buy.input';
import { GroupInput } from '../dto/group.input';
import { DonateGroup } from '../entities/donate-group.entity';
import { kitsForServer } from '../kit-shape';
import { GroupFeature } from '../entities/group-feature.entity';
import { GroupKit } from '../entities/group-kit.entity';
import { UsersDonateGroup } from '../entities/user-donate.entity';
import _ from 'lodash';
import { ConfigService } from 'src/admin/config/config.service';
import { ConfigField } from 'src/admin/config/config.enum';
import { configFieldNumber } from 'src/admin/config/config.utils';
import { currencyUtils, SystemCurrency } from 'src/common/utils/currencyUtils';
import { runAfterCommit } from 'src/common/utils/transaction';
import { Transactional } from 'typeorm-transactional';

export interface GroupQuote {
  group: DonateGroup;
  server: Server;
  period: Period;
  realCost: number;
  virtualCost: number;
}

@Injectable()
export class DonateGroupsService {
  constructor(
    private configService: ConfigService,
    private eventsService: EventsService,
    private historyService: HistoryService,
    private issuanceService: IssuanceService,
    @Inject('moment')
    private moment: MomentWrapper,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(UsersDonateGroup)
    private userDonatesRepository: Repository<UsersDonateGroup>,
    private webRoles: DonateWebRoleService,
    @InjectRepository(DonateGroup)
    private donateGroupsRepository: Repository<DonateGroup>,
    @InjectRepository(Server)
    private serversRepository: Repository<Server>,
    @InjectRepository(Period)
    private periodsRepository: Repository<Period>,
    @InjectRepository(GroupKit)
    private groupKitsRepository: Repository<GroupKit>,
  ) {}

  async find(relations: string[] = new Array(), allowed: string[] | null = null): Promise<DonateGroup[]> {
    const groups = await this.donateGroupsRepository.find({ relations });

    if (!allowed) return groups;

    return groups.filter((group) => (group.servers || []).some((server) => allowed.includes(server.id)));
  }

  async findByServer(id: string) {
    const groups = (
      await this.donateGroupsRepository
        .createQueryBuilder('group')
        .leftJoinAndSelect('group.periods', 'periods')
        .leftJoinAndSelect('group.kits', 'kits')
        .leftJoinAndSelect('kits.servers', 'kit_servers')
        .leftJoinAndSelect('kit_servers.server', 'kit_server')
        .leftJoinAndSelect('group.servers', 'servers')
        .leftJoinAndSelect('group.features', 'features')
        .where('group.hidden = :hidden', { hidden: false })
        .andWhere('group.purchasable = :purchasable', { purchasable: true })
        .orderBy({ price: 'ASC' })
        .getMany()
    ).filter((perm) => perm.servers.find((srv) => srv.id == id));

    return _(
      groups
        .filter((group) => group.periods.length)
        .map((group) =>
          Object.assign(group, {
            periods: _.orderBy(group.periods, ['multiplier'], ['asc']),
            kits: kitsForServer(group.kits, id),
          }),
        ),
    )
      .orderBy(['priority', 'id'], ['asc', 'asc'])
      .value();
  }

  async findByUserAndServer(server: string, user: string) {
    const groups = await this.userDonatesRepository.find({
      where: {
        server: { id: server },
        user: { uuid: user },
      },
      relations: ['user'],
    });

    return groups;
  }

  me(user: User): Promise<UsersDonateGroup[]> {
    return this.userDonatesRepository.findBy({ user: { uuid: user.uuid } });
  }

  udgByUUID(uuid: string): Promise<UsersDonateGroup[]> {
    return this.userDonatesRepository.findBy({ user: { uuid } });
  }

  grantOf(id: number, user: User): Promise<UsersDonateGroup | null> {
    return this.userDonatesRepository.findOne({ where: { id, user: { uuid: user.uuid } }, relations: ['user', 'server', 'group'] });
  }

  private findGrant(user: User, server: Server, group: DonateGroup): Promise<UsersDonateGroup | null> {
    return this.userDonatesRepository.findOne({
      where: { user: { uuid: user.uuid }, server: { id: server.id }, group: { id: group.id } },
      relations: ['user'],
      lock: { mode: 'pessimistic_write' },
    });
  }

  @Transactional()
  async give(user: User, server: Server, group: DonateGroup, period: Period, actor?: User) {
    await this.webRoles.lockUsers([user.uuid]);
    group = await this.webRoles.assertGroupGrant(group.id, actor, true);
    const userDonate = await this.findGrant(user, server, group);

    if (userDonate && !userDonate.expired) throw new BadRequestException();

    const from = userDonate?.expired && userDonate.expired > new Date() ? this.moment(userDonate.expired) : this.moment();
    const expired = period.expire ? from.utc().add(period.expire, 'seconds').toDate() : null;

    return this.grant(userDonate, user, server, group, expired, period.expire || 0);
  }

  @Transactional()
  async giveUntil(user: User, server: Server, group: DonateGroup, until: Date | null) {
    await this.webRoles.lockUsers([user.uuid]);
    group = await this.webRoles.assertGroupGrant(group.id, undefined, true);
    const userDonate = await this.findGrant(user, server, group);

    if (userDonate && (!userDonate.expired || userDonate.expired > new Date()))
      throw new BadRequestException('У получателя уже есть эта группа');

    return this.grant(userDonate, user, server, group, until, remainingSeconds(until));
  }

  private async grant(
    existing: UsersDonateGroup | null,
    user: User,
    server: Server,
    group: DonateGroup,
    expired: Date | null,
    seconds: number,
  ) {
    const userDonate = existing || new UsersDonateGroup();

    userDonate.expired = expired;
    userDonate.server = { id: server.id } as Server;
    userDonate.group = { id: group.id } as DonateGroup;
    userDonate.user = { uuid: user.uuid } as User;

    const saved = await this.userDonatesRepository.save(userDonate);

    saved.group = group;
    saved.server = server;

    if (this.issuanceService.isRcon(server)) {
      await this.issuanceService.deliverGroup(
        { username: user.username, uuid: user.uuid },
        server,
        { ingame_id: group.ingame_id, name: group.name },
        seconds,
      );
    }

    runAfterCommit(() => this.eventsService.emitKernel('give_group', saved, server?.id));
    runAfterCommit(() =>
      events().emit('donate.group.granted', {
        uuid: user.uuid,
        serverId: String(server.id),
        groupId: group.id,
        seconds,
      }),
    );

    await this.webRoles.grantForGroup(user.uuid, group.id);

    return saved;
  }

  @Transactional()
  async giveByDTO(input: GiveDonateGroupInput, actor?: User) {
    const user = await this.usersRepository.findOneBy({ uuid: input.user_uuid });
    const server = await this.serversRepository.findOneBy({ id: input.server_id });
    const group = await this.donateGroupsRepository.findOneBy({ id: input.group_id });
    const period = await this.periodsRepository.findOneBy({ id: input.period_id });

    if (!user || !server || !group || !period) throw new NotFoundException();

    await this.give(user, server, group, period, actor);
  }

  @Transactional()
  async take(id: number, request?: any) {
    const udg = await this.userDonatesRepository.findOne({ where: { id }, relations: ['user', 'server', 'group'] });
    if (!udg) throw new NotFoundException();

    await this.webRoles.lockUsers([udg.user.uuid]);
    if (request) await assertServerPermission(request, 'panel.users.donate', udg.server?.id);
    if (request?.user) await this.webRoles.assertGroupGrant(udg.group.id, request.user, true);

    await this.userDonatesRepository.remove(udg);
    await this.webRoles.revokeGroupRole(udg.user.uuid, udg.group.id);
    runAfterCommit(() => this.eventsService.emitKernel('take_group', udg, udg.server?.id));
    runAfterCommit(() =>
      events().emit('donate.group.revoked', {
        uuid: udg.user.uuid,
        serverId: String(udg.server.id),
        groupId: udg.group.id,
        reason: 'revoked',
      }),
    );

    if (this.issuanceService.isRcon(udg.server)) {
      await this.issuanceService.removeGroup({ username: udg.user.username, uuid: udg.user.uuid }, udg.server, {
        ingame_id: udg.group.ingame_id,
        name: udg.group.name,
      });
    }
  }

  async quote(user: User, input: GroupBuyInput): Promise<GroupQuote> {
    const cfg = await this.configService.load();
    const group = await this.findOne(input.group, ['servers', 'periods']);
    const server = group?.servers?.find((server) => server.id == input.server);
    const period = group?.periods?.find((period) => period.id == input.period);

    if (!group || !server || !period) throw new NotFoundException();

    await this.webRoles.assertGroupGrant(input.group);

    const price = currencyUtils.roundByType(currencyUtils.saleApply(group.price, group.sale) * period.multiplier, SystemCurrency.REAL);
    let virtual_sale = currencyUtils.roundByType(
      input.use_virtual && cfg[ConfigField.DonateGroupsVirtualUse] && group.virtual_percent !== 0
        ? (price / 100) * (group.virtual_percent ?? configFieldNumber(cfg, ConfigField.VirtualPercent))
        : 0,
      SystemCurrency.VIRTAUL,
    );

    if (virtual_sale >= user.virtual) virtual_sale = user.virtual;

    return {
      group,
      server,
      period,
      realCost: currencyUtils.roundByType(price - virtual_sale, SystemCurrency.REAL),
      virtualCost: currencyUtils.roundByType(virtual_sale, SystemCurrency.VIRTAUL),
    };
  }

  @Transactional()
  async buy(user: User, ip: string, input: GroupBuyInput) {
    const { group, server, period, realCost, virtualCost } = await this.quote(user, input);

    await debitUserBalance(this.usersRepository, user.uuid, realCost, virtualCost);

    user.real = currencyUtils.roundByType(user.real - realCost, SystemCurrency.REAL);
    user.virtual = currencyUtils.roundByType(user.virtual - virtualCost, SystemCurrency.VIRTAUL);

    await this.give(user, server, group, period);
    await this.historyService.create(HistoryType.DonateGroupPurchase, ip, user, group, server, period, {
      real: realCost,
      virtual: virtualCost,
    });
  }

  findOne(id: number, relations?: string[]): Promise<DonateGroup> {
    return this.donateGroupsRepository.findOne({ where: { id }, relations });
  }

  @Transactional()
  async create(input: GroupInput, request?: any) {
    await assertFieldAccess('donate_group', input, null, request);
    await assertServerList(request, 'panel.donate.groups.create', input.servers);
    await assertDonateWebPerms(input.web_perms, request);
    const group = new DonateGroup();

    group.name = input.name;
    group.description = input.description;
    group.purchasable = input.purchasable ?? group.purchasable ?? true;
    group.price = group.purchasable ? currencyUtils.roundByType(input.price, SystemCurrency.REAL) : 0;
    group.sale = input.sale;
    group.ingame_id = input.ingame_id;
    group.web_perms = input.web_perms;
    group.web_role = (await this.webRoles.resolveWebRole(input.web_role_id, request)) ?? null;
    group.features = input.features.map((feature) => Object.assign(new GroupFeature(), feature));
    group.virtual_percent = input.virtual_percent;
    group.referal_percent = input.referal_percent ?? null;
    group.hidden = input.hidden === true;
    group.giftable = input.giftable !== false;
    group.regiftable = input.regiftable !== false;
    group.color = input.color ?? null;

    group.servers = await this.serversRepository.findBy({
      id: In(input.servers),
    });

    group.periods = await this.periodsRepository.findBy({
      id: In(input.periods),
    });

    group.kits = await this.groupKitsRepository.findBy({
      id: In(input.kits),
    });

    return this.donateGroupsRepository.save(group);
  }

  async sort(input: NumberSortInput) {
    const servers = await this.donateGroupsRepository.findBy({ id: In(input.items.map((srv) => srv.id)) });

    return this.donateGroupsRepository.save(
      servers.map((dong) => {
        const updatedSort = input.items.find((dg) => dg.id == dong.id);

        if (updatedSort) return { ...dong, priority: updatedSort.priority };

        return dong;
      }),
    );
  }

  @Transactional()
  async update(id: number, input: GroupInput, request?: any) {
    await this.webRoles.lockUsers(await this.webRoles.affectedUsers('group', [id]));
    const group = await this.donateGroupsRepository.findOne({ where: { id }, relations: ['servers', 'web_role'], lock: { mode: 'pessimistic_write' } });

    if (!group) {
      throw new NotFoundException();
    }

    await assertFieldAccess('donate_group', input, group, request);
    await assertServerList(
      request,
      'panel.donate.groups.update',
      input.servers,
      (group.servers || []).map((server) => server.id),
    );

    await assertDonateWebPerms(input.web_perms, request, group.web_perms || []);

    group.name = input.name;
    group.description = input.description;
    group.purchasable = input.purchasable ?? group.purchasable ?? true;
    group.price = group.purchasable ? currencyUtils.roundByType(input.price, SystemCurrency.REAL) : 0;
    group.sale = input.sale;
    group.ingame_id = input.ingame_id;
    group.web_perms = input.web_perms;
    if (input.web_role_id !== undefined)
      group.web_role = await this.webRoles.resolveWebRole(input.web_role_id, request, group.web_role?.id);
    group.features = input.features.map((feature) => Object.assign(new GroupFeature(), feature));
    group.virtual_percent = input.virtual_percent;
    group.referal_percent = input.referal_percent ?? null;
    group.hidden = input.hidden === true;
    group.giftable = input.giftable !== false;
    group.regiftable = input.regiftable !== false;
    group.color = input.color ?? null;

    group.servers = await this.serversRepository.findBy({
      id: In(input.servers),
    });

    group.periods = await this.periodsRepository.findBy({
      id: In(input.periods),
    });

    group.kits = await this.groupKitsRepository.findBy({
      id: In(input.kits),
    });

    const saved = await this.donateGroupsRepository.save(group);

    await this.webRoles.syncGroup(id);
    return saved;
  }

  @Transactional()
  async remove(id: number, request?: any) {
    await this.webRoles.lockUsers(await this.webRoles.affectedUsers('group', [id]));
    const group = await this.donateGroupsRepository.findOne({ where: { id }, relations: ['servers', 'web_role'], lock: { mode: 'pessimistic_write' } });

    if (!group) {
      throw new NotFoundException();
    }

    await assertServerEntities(request, 'panel.donate.groups.delete', [group]);

    if (request?.user) await this.webRoles.assertGroupGrant(id, request.user, true);

    const affected = await this.webRoles.affectedUsers('group', [id]);
    const removed = await this.donateGroupsRepository.remove(group);

    await this.webRoles.syncUsers(affected);
    return removed;
  }

  @Transactional()
  async removeMany(ids: number[], request?: any) {
    await this.webRoles.lockUsers(await this.webRoles.affectedUsers('group', ids));
    const groups = await this.donateGroupsRepository.find({
      where: {
        id: In(ids),
      },
      relations: ['servers'],
    });

    await assertServerEntities(request, 'panel.donate.groups.delete.many', groups);

    if (request?.user)
      for (const record of groups) await this.webRoles.assertGroupGrant(record.id, request.user, true);

    const affected = await this.webRoles.affectedUsers('group', ids);
    const removed = await this.donateGroupsRepository.remove(groups);

    await this.webRoles.syncUsers(affected);
    return removed;
  }

  async updateIcon(id: number, file: Express.Multer.File) {
    assertUploadedFile(file);

    const group = await this.findOne(id);

    if (!group) {
      StorageManager.remove(file.filename);
      throw new NotFoundException();
    }

    StorageManager.remove(group.icon);
    group.icon = file.filename;

    return this.donateGroupsRepository.save(group);
  }

  async removeIcon(id: number) {
    const group = await this.findOne(id);

    if (!group) {
      throw new NotFoundException();
    }

    StorageManager.remove(group.icon);
    group.icon = null;

    return this.donateGroupsRepository.save(group);
  }
}
