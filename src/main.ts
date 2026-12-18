import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import {NodeAdapter} from '@nestjs/platform-node'
async function bootstrap() {
  const port = process.env.PORT ?? 3000
  const app = await NestFactory.create(AppModule , new NodeAdapter());
  await app.listen(port , ()=>{
    console.log(`Server is running on port ${port} 🤖`);
    
  });
}
await bootstrap();
