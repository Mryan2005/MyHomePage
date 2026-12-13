import {cachePolicy, fileStatus} from '../../src/file-status';

export async function onRequestGet() {
    return Response.json(await fileStatus(), {headers: {'Cache-Control': cachePolicy}});
}
