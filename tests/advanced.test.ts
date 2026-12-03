import assert from 'node:assert/strict';
import {test} from 'node:test';
import {matches,smartTracks,backup,validateBackup} from '../lib/advanced';
import type {Track} from '../lib/library';
const track=(id:string,added:number,plays:number):Track=>({id,name:`Song ${id}`,blob:new Blob(['audio']),format:'WAV',added,likes:false,plays,lyrics:'Hello world',artist:'Night Artist',album:'Moon',genre:'Ambient',mood:'focus'});
test('searches saved metadata and lyrics with all query words',()=>{const t=track('one',1,0);assert.equal(matches(t,'night ambient'),true);assert.equal(matches(t,'hello moon'),true);assert.equal(matches(t,'night missing'),false)});
test('smart views use explicit mood and sort by plays or date',()=>{const a=track('a',1,10),b=track('b',2,2);assert.deepEqual(smartTracks([a,b],'recent').map(t=>t.id),['b','a']);assert.deepEqual(smartTracks([b,a],'popular').map(t=>t.id),['a','b']);assert.equal(smartTracks([a,b],'mood:sleep').length,0)});
test('metadata backup excludes audio and rejects malformed documents',()=>{const result=backup([track('a',1,2)],[{id:'p',name:'Mix',trackIds:['a']}]);assert.equal('blob' in result.tracks[0],false);assert.deepEqual(validateBackup(result),result);assert.throws(()=>validateBackup({version:1,tracks:[],playlists:[{id:'p',trackIds:[{}]}]}));assert.throws(()=>validateBackup({version:2,tracks:[],playlists:[]}))});

test('queue respects the current track and repeat mode',async()=>{const {upcoming}=await import('../lib/advanced');const list=[track('a',1,0),track('b',2,0),track('c',3,0)];assert.deepEqual(upcoming(list,'b','off').map(t=>t.id),['c']);assert.deepEqual(upcoming(list,'b','all').map(t=>t.id),['c','a','b']);assert.deepEqual(upcoming(list,'b','one').map(t=>t.id),['b']);assert.deepEqual(upcoming(list,'c','off'),[])});
