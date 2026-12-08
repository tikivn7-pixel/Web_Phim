'use strict';
(async function() {
  const $=id=>document.getElementById(id);
  let model, own=new Map(), current=new Map();
  function profile() {
    const id=Number($('profile').value);
    current=id ? new Map(model.users.get(id)) : own;
    $('search').value='';$('stars').value='0';
    $('profile-info').textContent=current.size+' phim đã chấm · '+[...current.values()].filter(score=>score===5).length+' phim 5 sao.'+(id?' Điểm thật từ MovieLens, chỉ đọc.':' Điểm tự chấm chỉ giữ trong phiên mở trang này.');
    renderRatings(); $('results').replaceChildren(); $('explanation').textContent='';
    if(id) $('recommend').click();
  }
  function renderRatings() {
    const query=$('search').value.trim().toLowerCase();
    const sample=!!$('profile').value, stars=Number($('stars').value);
    const matches=sample || stars ? MovieLensCF.ratedMovies(model,current,{query,stars}) : model.movies.filter(movie=>movie.title.toLowerCase().includes(query)).sort((a,b)=>Number(current.has(b.id))-Number(current.has(a.id))||a.id-b.id);
    const visible=sample || stars ? matches : matches.slice(0,30);
    $('ratings-info').textContent='Hiển thị '+visible.length+'/'+matches.length+' phim'+(sample?' đã được người dùng này đánh giá.':' phù hợp. Dùng tìm kiếm để xem phim khác.');
    $('ratings').replaceChildren();
    for(const movie of visible) {
      const row=document.createElement('div');row.className='rating-row';
      const label=document.createElement('label');label.htmlFor='movie-'+movie.id;label.textContent=movie.title;
      const select=document.createElement('select');select.id=label.htmlFor;select.disabled=!!$('profile').value;
      for(let score=0;score<=5;score++){const option=document.createElement('option');option.value=score;option.textContent=score?score+'/5':'Chưa chấm';select.append(option);}
      select.value=current.get(movie.id)||0;
      select.onchange=()=>{const score=Number(select.value);if(score)own.set(movie.id,score);else own.delete(movie.id);$('profile-info').textContent=own.size+' phim đã chấm.';};
      row.append(label,select);$('ratings').append(row);
    }
  }
  $('profile').onchange=profile;$('search').oninput=()=>renderRatings();$('stars').onchange=()=>renderRatings();
  $('recommend').onclick=()=>{
    const result=MovieLensCF.recommend(model,current,{excludeUser:Number($('profile').value)||null});
    $('results').replaceChildren();
    $('explanation').textContent=current.size<3?'Hãy chấm ít nhất 3 phim với các mức điểm khác nhau.':result.items.length?'Tìm thấy '+result.neighbors+' hàng xóm phù hợp. Điểm dưới đây là dự đoán /5.':'Chưa đủ người dùng tương đồng hoặc phim có đủ đánh giá. Hãy chấm thêm phim với các mức điểm khác nhau.';
    for(const movie of result.items){const card=document.createElement('article'),title=document.createElement('h3'),score=document.createElement('p'),genres=document.createElement('p');title.textContent=movie.title;score.textContent=movie.score.toFixed(2)+'/5 · '+movie.support+' hàng xóm đã chấm';genres.textContent=movie.genres.join(', ');card.append(title,score,genres);$('results').append(card);}
  };
  try {
    const response=await fetch('data/movielens.json');if(!response.ok)throw Error('HTTP '+response.status);
    model=MovieLensCF.build(await response.json());
    for(const id of [...model.users.keys()].sort((a,b)=>a-b)){const option=document.createElement('option');option.value=id;option.textContent='MovieLens #'+id;$('profile').append(option);}
    $('controls').disabled=false;$('status').textContent='Đã tải dữ liệu MovieLens 100K. Chọn hồ sơ mẫu hoặc tự chấm phim.';profile();
  }catch(error){$('status').textContent='Không tải được dữ liệu. Chạy npm run movielens:import sau khi tải bộ dữ liệu theo Backend/MOVIELENS.md, rồi mở trang qua HTTP. ('+error.message+')';}
})();
