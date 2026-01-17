import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

console.log('BOOTSTRAP FILE:', import.meta.url);

async function bootstrap() {
	const app = await NestFactory.create(AppModule);

	const config = new DocumentBuilder()
	.setTitle('AI search text documents api')
	.setDescription('Search text documents using AI embeddings and Elasticsearch')
	.setVersion('1.0.0')
	.build();
	const document = SwaggerModule.createDocument(app, config);
	SwaggerModule.setup('api', app, document);

	await app.listen(3000);
	console.log('API is running on http://localhost:3000');
}

bootstrap().catch((err) => {
	console.error(err);
	process.exit(1);
});

