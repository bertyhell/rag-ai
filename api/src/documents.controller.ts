import {Body, Controller, Delete, Get, HttpCode, Param, Post} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { FindSimilarDto, StoreDto } from './dto';

@ApiTags('Documents')
@Controller()
export class DocumentsController {
	constructor(private readonly docs: DocumentsService) {}

	// GET / -> 200 OK
	@Get()
	@HttpCode(200)
	@ApiOperation({ summary: 'Check if the API is started' })
	@ApiResponse({ status: 200, description: 'API started confirmation.' })
	async getRoot() {
		return { started: true };
	}

	// POST /store { id, title, text } -> 200 OK
	@Post('store')
	@HttpCode(200)
	@ApiOperation({ summary: 'Store a document by id, title and text' })
	@ApiBody({ type: StoreDto })
	@ApiResponse({ status: 200, description: 'Document stored successfully.' })
	async store(@Body() body: StoreDto) {
		await this.docs.store(body.id, body.title, body.text);
		return { ok: true };
	}

	// POST /find-similar { text } -> 200 [{id, title}, ...]
	@Post('find-similar')
	@HttpCode(200)
	@ApiOperation({ summary: 'Find similar documents by text' })
	@ApiBody({ type: FindSimilarDto })
	@ApiResponse({ status: 200, description: 'List of similar documents with id and title.' })
	async findSimilar(@Body() body: FindSimilarDto) {
		return this.docs.findSimilar(body.text);
	}

	// DELETE /delete/:id -> 200 OK (even if missing)
	@Delete('delete/:id')
	@HttpCode(200)
	@ApiOperation({ summary: 'Delete a document by id' })
	@ApiResponse({ status: 200, description: 'Document deleted (or not found).' })
	async delete(@Param('id') id: string) {
		await this.docs.delete(id);
		return { ok: true };
	}

	// DELETE /purge -> 200 OK
	@Delete('purge')
	@HttpCode(200)
	@ApiOperation({ summary: 'Delete all documents' })
	@ApiResponse({ status: 200, description: 'All documents purged.' })
	async purge() {
		await this.docs.purge();
		return { ok: true };
	}
}
