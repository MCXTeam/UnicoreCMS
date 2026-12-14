import { Exclude, Transform, Type } from 'class-transformer';
import { Cloak } from 'src/game/cabinet/skin/entities/cloak.entity';
import { Skin } from 'src/game/cabinet/skin/entities/skin.entity';
import { User } from '../entities/user.entity';
import { effectivePermissions } from 'src/admin/roles/guards/permisson.guard';
import { BanDto } from 'src/game/cabinet/bans/dto/account-ban.dto';

export class UserDto {
  uuid: string;

  username: string;

  email: string;

  skin?: Skin;

  cloak?: Cloak;

  @Exclude()
  password: string;

  @Exclude()
  accessToken: string;

  password_change_required?: boolean;

  two_factor_enabled?: boolean;

  @Exclude()
  two_factor_secret?: string;

  @Exclude()
  two_factor_secret_temp?: string;

  superuser: boolean;

  activated: boolean;

  real: number;

  perms: string[];

  roles: string[];

  @Type(() => BanDto)
  ban: BanDto;

  created: Date;

  updated: Date;

  constructor(partial: Partial<User>, donated: string[] = []) {
    Object.assign(this, effectivePermissions(partial, donated));
  }
}

export class UserBasicDto {
  uuid: string;

  username: string;

  email: string;

  skin?: Skin;

  cloak?: Cloak;

  @Exclude()
  password: string;

  @Exclude()
  accessToken: string;

  password_change_required?: boolean;

  two_factor_enabled?: boolean;

  @Exclude()
  two_factor_secret?: string;

  @Exclude()
  two_factor_secret_temp?: string;

  superuser: boolean;

  activated: boolean;

  real: number;

  perms: string[];

  roles: string[];

  created: Date;

  updated: Date;

  @Type(() => BanDto)
  ban: BanDto;

  constructor(partial: Partial<User>) {
    Object.assign(this, partial);
  }
}
