import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateUserCommand } from '../impl/create-user.command';
import { UserService } from 'src/user/user.service';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(private readonly userService: UserService) {}

  async execute(command: CreateUserCommand): Promise<any> {
    const { email, first_name, last_name, password, isActive } = command;
    return this.userService.create({
      email,
      first_name,
      last_name,
      password,
      isActive,
    });
  }
}
