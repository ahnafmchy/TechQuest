// All screenshot images and guide links are part of the offline file.
{
 const prev=db
 db=empty()
 const v3=empty()
 v3.version=3;v3.avatar=0;v3.welcomed=true;v3.name='Robin';delete v3.chapters
 const loaded=parseBackup(JSON.stringify(v3))
 assert.equal(loaded.avatar,0);assert.equal(loaded.version,5);assert.equal(loaded.name,'Robin')
 assert.equal(crewNames[empty().avatar],'Robot')
 assert.deepEqual(Object.keys(loaded.chapters),[])
 assert.equal(crewOrder[0],empty().avatar)
 assert.equal(new Set(crewOrder).size,6)
 assert.equal(Object.keys(creditData.profiles).length,3)
 for(const u of Object.values(creditData.profiles))assert(/^https:\/\//.test(u))
 assert.equal(Object.keys(fieldbook).length,12)
 assert.equal(Object.keys(labPhotos).length,12)
 assert.equal(matchingBooks('').length,12)
 assert(!bookShelf().includes('undefined'))
 for(const t of tracks){
   const id=t.id,f=fieldbook[id]
   assert(f.sections.length===5&&f.source[1].startsWith('https://'))
   assert(labPhotos[id].startsWith('data:image/jpeg;base64,/9j/'))
   assert(f.tour.length===3&&f.follow.length===3&&f.check.length===2)
   for(const link of f.follow)assert.equal(byId.get(link).t.id,id)
   for(let i=0;i<3;i++){
     bookStop=i
     const shot=bookPhoto(t)
     const [x,y,w,h]=bookScreens[id][i]
     assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100)
     assert(shot.includes(esc(f.tour[i][0])))
     const hash='#'+bookRoute(id,i)
     assert.equal(guideStageFor(hash),i)
     const pageMarkup=chapterPage(t,hash)
     assert(pageMarkup.includes(esc(f.title)))
     assert(!pageMarkup.includes('undefined'))
   }
   assert(matchingBooks(f.title).includes(t))
   db.chapters[id]=7
   assert.equal(guideCount(id),3)
 }
 roundtrip()
 db.chapters.systems=8
 assert.throws(()=>parseBackup(JSON.stringify(db)))
 db=prev;bookStop=0
 console.log('Passed 12 field guides, 36 annotated views, all follow-up lessons, credit links, avatar order and v3 profile migration.')
}
