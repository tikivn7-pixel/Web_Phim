'use strict';
const fs = require('node:fs');
const path = require('node:path');
const source = path.resolve(process.argv[2] || 'Backend/data/ml-100k');
const genres = ['Unknown','Action','Adventure','Animation',"Children's",'Comedy','Crime','Documentary','Drama','Fantasy','Film-Noir','Horror','Musical','Mystery','Romance','Sci-Fi','Thriller','War','Western'];
const movies = fs.readFileSync(path.join(source, 'u.item'), 'latin1').trim().split(/\r?\n/).map(line => {
  const fields = line.split('|');
  return {id:Number(fields[0]), title:fields[1], genres:genres.filter((_, i) => fields[i + 5] === '1')};
});
const ratings = fs.readFileSync(path.join(source, 'u.data'), 'utf8').trim().split(/\r?\n/).map(line => line.split(/\s+/).slice(0, 3).map(Number));
const ids = new Set(movies.map(movie => movie.id));
if (movies.length !== 1682 || ratings.length !== 100000 || new Set(ratings.map(row => row[0])).size !== 943 || ratings.some(([u,m,r]) => !Number.isInteger(u) || u < 1 || u > 943 || !ids.has(m) || !Number.isInteger(r) || r < 1 || r > 5)) throw Error('Dữ liệu không đúng MovieLens 100K.');
const destination = path.join(__dirname, '../Frontend/data/movielens.json');
fs.writeFileSync(destination, JSON.stringify({source:'https://grouplens.org/datasets/movielens/100k/', movies, ratings}));
console.log('Đã nhập 100000 đánh giá, 943 người dùng, 1682 phim: ' + destination);
