import { Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { createClient } from 'redis';
import Redis from 'ioredis';

@Module({
  providers: [
    {
     provide: 'REDIS_CLIENT',
  useFactory: async () => {
    const client = new Redis({
      host: '127.0.0.1',
      port: 6379,
    });
    return client;
  }},
    RedisService,
  ],
  exports: ['REDIS_CLIENT', RedisService],
})
export class RedisModule {}

// import { Module, Global } from '@nestjs/common';
// import Redis from 'ioredis';
// import { RedisService } from './redis.service';

// @Global()
// @Module({
//   providers: [
//     {
//       provide: 'REDIS_CLIENT',
//       useFactory: () => {
//         const client = new Redis({
//           host: 'shakwacopy01_redis', // من docker compose
//           port: 6379,
//         });
//         return client;
//       },
//     },
//     RedisService,
//   ],
//   exports: ['REDIS_CLIENT', RedisService],
// })
// export class RedisModule {}
