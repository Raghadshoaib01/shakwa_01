import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    console.log('test logs')
        console.log('second logs')
    return 'Hello World! docker is workkkkkk';
  }
}
