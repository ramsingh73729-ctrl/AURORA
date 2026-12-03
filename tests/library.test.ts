import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {putTrack,getTracks,deleteTrack,putPlaylist,getPlaylists,deletePlaylist} from '../lib/library';

test('local tracks and playlist data survive reads and can be removed',async()=>{
 const track={id:'test-track',name:'Test tone',blob:new Blob(['audio'],{type:'audio/wav'}),format:'WAV',added:123,likes:false,plays:0,lyrics:''};
 await putTrack(track);
 assert.equal((await getTracks())[0].name,'Test tone');
 await putTrack({...track,likes:true,lyrics:'Example'});
 assert.equal((await getTracks())[0].likes,true);
 const list={id:'test-list',name:'My mix',trackIds:[track.id]};
 await putPlaylist(list);
 assert.deepEqual((await getPlaylists())[0].trackIds,['test-track']);
 await putPlaylist({...list,trackIds:[]});
 assert.deepEqual((await getPlaylists())[0].trackIds,[]);
 await deletePlaylist(list.id);await deleteTrack(track.id);
 assert.equal((await getPlaylists()).length,0);assert.equal((await getTracks()).length,0);
});
