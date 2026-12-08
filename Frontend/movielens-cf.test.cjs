'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const CF=require('./movielens-cf.js');
test('sample profiles show all rated movies and filter actual five-star ratings',()=>{
  const model={movies:Array.from({length:39},(_,i)=>({id:i+1,title:'Movie '+(i+1)}))};
  const ratings=new Map(model.movies.map(movie=>[movie.id,movie.id>31?5:3]));
  assert.equal(CF.ratedMovies(model,ratings).length,39);
  assert.equal(CF.ratedMovies(model,ratings,{stars:5}).length,8);
  assert.deepEqual(CF.ratedMovies(model,ratings,{stars:5,query:'Movie 39'}).map(movie=>movie.id),[39]);
});
test('Pearson requires overlap and handles constant ratings',()=>{
  assert.equal(CF.similarity(new Map([[1,5]]),new Map([[1,5]])),0);
  assert.equal(CF.similarity(new Map([[1,3],[2,3],[3,3]]),new Map([[1,1],[2,2],[3,4]])),0);
  assert.ok(CF.similarity(new Map([[1,1],[2,2],[3,4]]),new Map([[1,5],[2,4],[3,2]]))<0);
});
test('recommend unseen movies using other users and bounded predictions',()=>{
  const ratings=[];
  for(let user=1;user<=4;user++)for(const [movie,rating] of [[1,1],[2,3],[3,5],[4,5]])ratings.push([user,movie,rating]);
  const model=CF.build({movies:[1,2,3,4].map(id=>({id,title:String(id)})),ratings});
  const result=CF.recommend(model,new Map([[1,1],[2,3],[3,5]]),{excludeUser:1});
  assert.equal(result.neighbors,3);assert.deepEqual(result.items.map(movie=>movie.id),[4]);
  assert.equal(result.items[0].support,3);assert.ok(result.items[0].score>=1&&result.items[0].score<=5);
  assert.deepEqual(CF.recommend(model,new Map()).items,[]);
  assert.deepEqual(CF.recommend(model,new Map([[1,1],[2,3],[3,5],[4,5]])).items,[]);
});
test('exclude negative neighbors and candidates without enough support',()=>{
  const model=CF.build({movies:[{id:4}],ratings:[[1,1,1],[1,2,3],[1,3,5],[1,4,5],[2,1,5],[2,2,3],[2,3,1],[2,4,5]]});
  const result=CF.recommend(model,new Map([[1,1],[2,3],[3,5]]));
  assert.equal(result.neighbors,1);assert.deepEqual(result.items,[]);
});
