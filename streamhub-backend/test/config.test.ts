import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseConfig} from '../src/config';
const valid={NODE_ENV:'test',DATABASE_URL:'postgresql://u:p@localhost/db',REDIS_URL:'redis://localhost:6379',APP_ORIGIN:'http://localhost:3001',ACCESS_TOKEN_SECRET:'x'.repeat(32),SMTP_HOST:'localhost',SMTP_PORT:'1025',SMTP_FROM:'test@example.com'};
test('accepts a complete local configuration',()=>{const c=parseConfig(valid);assert.equal(c.PORT,3000);assert.equal(c.APP_ORIGIN,'http://localhost:3001')});
test('rejects missing secrets and non-origin CORS values',()=>{assert.throws(()=>parseConfig({...valid,ACCESS_TOKEN_SECRET:'short'}));assert.throws(()=>parseConfig({...valid,APP_ORIGIN:'http://localhost:3001/path'}));assert.throws(()=>parseConfig({...valid,NODE_ENV:'production'}));});
test('private API needs a public origin only when Google OAuth is enabled',()=>{
 const base={...valid,NODE_ENV:'production',APP_ORIGIN:'https://example.com'};
 assert.equal(parseConfig(base).API_ORIGIN,undefined);
 assert.throws(()=>parseConfig({...base,GOOGLE_CLIENT_ID:'id',GOOGLE_CLIENT_SECRET:'secret'}));
 assert.throws(()=>parseConfig({...base,GOOGLE_CLIENT_ID:'id',GOOGLE_CLIENT_SECRET:'secret',API_ORIGIN:'http://example.com'}));
 assert.equal(parseConfig({...base,GOOGLE_CLIENT_ID:'id',GOOGLE_CLIENT_SECRET:'secret',API_ORIGIN:'https://api.example.com'}).API_ORIGIN,'https://api.example.com');
});
