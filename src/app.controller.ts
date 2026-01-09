import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
        console.log('test');
    return this.appService.getHello();
  }

   @Get('instance')
getInstance() {
  return {
    port: process.env.PORT || 3000,
  };
}
}
