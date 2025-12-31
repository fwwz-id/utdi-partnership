import Keyv from 'keyv';
import KeyvMemcache from '@keyv/memcache';

const memcache = new KeyvMemcache("localhost:11211");
export const keyv = new Keyv({ store: memcache });
