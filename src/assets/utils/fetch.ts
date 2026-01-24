import _fetch from 'node-fetch'
import { version } from '../../../package.json'
const USER_AGENT = `silvernote-mcp/${version}`;

export default async function fetch(url: string, parms: any) 
{
    return await fetch(url, {
        ...parms,
        Headers: {
            "User-Agent": USER_AGENT
        }
    })
}

export {
    USER_AGENT
}