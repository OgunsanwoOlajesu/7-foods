// import type {ClientSession, QueryFilter} from 'mongoose'
// import { BaseRepository } from '../core/repository/BaseRepository'
// import { UserModel, type IUser } from '../model/user.model'
// import type { PaginationResult, PaginationOptions, Role } from '../types'
// import { escapeRegex } from '../utils/pagination'

// export interface UserListFilter {
//     role?: Role;
//     isActive?: boolean;
//     search?: string;
// }

// export interface IUserRepository {
//     findById(id: string, session? : ClientSession): Promise<IUser | null>;
//     findByEmail(email: string): Promise<IUser | null>;
//     findByEmailWithPassword(email: string): Promise<IUser | null>;
//     create(data: Partial<IUser>): Promise<IUser>
//     updateById(id: string, update: Partial<IUser> | Record < string, unknown>): Promise <IUser | null>
//     list (filter: UserListFilter, options: PaginationOptions): Promise<PaginationResult<IUser>>
// }

// export class UserRepository extends BaseRepository<IUser>implements IUserRepository{
//     constructor(){
//         super(UserModel)
//     }

//     findByEmail(email: string): Promise<IUser | null> {
//         return this.findOne({email:email.toLowerCase()})
//     }

//     findByEmailWithPassword(email: string): Promise<IUser | null> {
//         return this.model.findOne({email:email.toLowerCase()}).select('+passwordHash').lean<IUser>().exec();
//     }

//     list(filter: UserListFilter, options: PaginationOptions): Promise<PaginationResult<IUser>>{
//         const query: QueryFilter<IUser> = {};
//         if(filter.role) query.role = filter.role
//         if(filter.isActive !== undefined)query.isActive = filter.isActive;
//         if(filter.search){
//             const rx = new RegExp(escapeRegex(filter.search), 'i');
//             query.$or = [{name: rx}, {email: rx}]
//         }
//         return this.paginate(query, options)
//     }
// }

import { User } from "../model/authModel/user.model";

// A REPOSITORY is the only place that talks to the database for one kind of data.
// The service asks the repository ("find this user"); it never writes database queries itself.
export class UserRepository {
  async findByEmail(email: string) {
    return User.findOne({ email });
  }

  // The password is hidden by default (select:false), so login must ask for it with '+password'.
  async findByEmailWithPassword(email: string) {
    return User.findOne({ email }).select("+password");
  }

  async findById(id: string) {
    return User.findById(id);
  }

  async create(data: { name: string; email: string; password: string }) {
    return User.create(data);
  }
}