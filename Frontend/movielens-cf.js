(function(root) {
  'use strict';
  function build(data) {
    const users = new Map();
    for (const [user, movie, rating] of data.ratings) {
      if (!users.has(user)) users.set(user, new Map());
      users.get(user).set(movie, rating);
    }
    return {users, movies:data.movies, means:new Map([...users].map(([id, ratings]) => [id, mean(ratings)]))};
  }
  function mean(ratings) { return [...ratings.values()].reduce((sum, value) => sum + value, 0) / ratings.size; }
  function similarity(a, b) {
    const shared = [...a.keys()].filter(id => b.has(id));
    if (shared.length < 3) return 0;
    const ma = shared.reduce((sum,id) => sum + a.get(id), 0) / shared.length;
    const mb = shared.reduce((sum,id) => sum + b.get(id), 0) / shared.length;
    let numerator = 0, aa = 0, bb = 0;
    for (const id of shared) { const x=a.get(id)-ma, y=b.get(id)-mb; numerator+=x*y; aa+=x*x; bb+=y*y; }
    // Shrink correlations with few shared ratings to reduce accidental matches.
    return aa && bb ? numerator / Math.sqrt(aa*bb) * shared.length/(shared.length+10) : 0;
  }
  function recommend(model, ratings, {excludeUser=null, limit=12}={}) {
    if (ratings.size < 3) return {items:[], neighbors:0};
    const neighbors = [...model.users].filter(([id]) => id !== excludeUser).map(([id, other]) => ({id, ratings:other, weight:similarity(ratings,other)})).filter(user => user.weight > 0).sort((a,b) => b.weight-a.weight || a.id-b.id).slice(0,40);
    const sums = new Map(), average = mean(ratings);
    for (const neighbor of neighbors) for (const [id,rating] of neighbor.ratings) {
      if (ratings.has(id)) continue;
      const entry = sums.get(id) || {sum:0, weight:0, support:0};
      entry.sum += neighbor.weight * (rating-model.means.get(neighbor.id));
      entry.weight += neighbor.weight; entry.support++; sums.set(id,entry);
    }
    const items = model.movies.filter(movie => sums.get(movie.id)?.support >= 3).map(movie => {
      const entry=sums.get(movie.id);
      return {...movie, score:Math.max(1,Math.min(5,average+entry.sum/entry.weight)), support:entry.support};
    }).sort((a,b) => b.score-a.score || b.support-a.support || a.id-b.id).slice(0,limit);
    return {items, neighbors:neighbors.length};
  }
  function ratedMovies(model, ratings, {query='', stars=0}={}) {
    return model.movies.filter(movie => ratings.has(movie.id) && (!stars || ratings.get(movie.id) === stars) && movie.title.toLowerCase().includes(query.toLowerCase())).sort((a,b) => ratings.get(b.id)-ratings.get(a.id) || a.id-b.id);
  }
  const api={build,similarity,recommend,ratedMovies};
  if (typeof module !== 'undefined' && module.exports) module.exports=api; else root.MovieLensCF=api;
})(globalThis);
