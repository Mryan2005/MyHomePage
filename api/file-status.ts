import type {IncomingMessage, ServerResponse} from 'node:http';
import {cachePolicy, fileStatus} from '../src/file-status';

export default async function handler(request: IncomingMessage, response: ServerResponse) {
    if (request.method !== 'GET') {
        response.writeHead(405, {Allow: 'GET'}).end();
        return;
    }
    const status = await fileStatus();
    response.writeHead(200, {'Content-Type': 'application/json', 'Cache-Control': cachePolicy});
    response.end(JSON.stringify(status));
}
