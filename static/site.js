// 상단 바 색, 등장, 폰 메뉴, 예약 문자, 사진 크게 보기 — 라이브러리 없음
(function () {
  var top = document.querySelector('.top'), hero = document.querySelector('.hero');
  if (top) {
    if (!hero) top.classList.add('solid');
    else new IntersectionObserver(function (e) { top.classList.toggle('solid', !e[0].isIntersecting); }, { rootMargin: '-76px 0px 0px 0px' }).observe(hero);
  }
  // 등장: 같이 들어온 것들은 위에서부터 0.25초 간격으로 줄 세운다(큰 제목 → 작은 글씨, 12/8). 기다림은 최대 1초
  var next = 0;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
    if (!e.isIntersecting) return;
    var el = e.target, now = performance.now(), wait = Math.max(0, next - now);
    next = Math.min(Math.max(now, next) + 250, now + 1000);
    io.unobserve(el);
    setTimeout(function () { el.classList.add('in'); }, wait);
  }); }, { threshold: .12 });
  document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });

  // 사진 시네마틱 열림: 가로로 긴 사진은 위아래로, 세로로 긴 사진은 양옆으로 열린다(12/8 대표님).
  // 첫 화면 사진(.hero·.pcover)·작은 그림은 빼고, 움직임 줄이기 설정이면 안 한다. JS가 없으면 그냥 보인다.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // 사진 가운데 줄이 화면 아래 15% 선을 넘으면 연다 = 사진이 반쯤 들어왔을 때
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); co.unobserve(e.target); } }); }, { rootMargin: '0px 0px -15% 0px' });
    document.querySelectorAll('main img').forEach(function (im) {
      if (im.closest('.hero, .pcover, dialog')) return;
      var r = im.getBoundingClientRect();
      if (r.width < 120 || r.height < 80) return;
      im.classList.add('cut', r.width >= r.height ? 'cut-v' : 'cut-h');
      im.addEventListener('transitionend', function (e) { if (e.propertyName === 'clip-path') im.classList.add('done'); });
      co.observe(im);
    });
  }

  // 메뉴: 열면 지금 페이지 사진, 항목에 올리면 그 페이지 사진(넓은 PC만, 올린 것만 불러옴). 닫을 땐 접히는 동안 기다렸다 닫는다
  var sheet = document.querySelector('.sheet'), mLinks = sheet.querySelectorAll('.sheet-nav a'), mPv = sheet.querySelector('.sheet-pv'), mWide = matchMedia('(min-width:1100px)');
  function mShow(i) {
    if (!mPv || !mWide.matches) return;
    var pics = mPv.querySelectorAll('i'), p = pics[i];
    if (!p) return;
    if (!p.style.backgroundImage) p.style.backgroundImage = 'url("' + p.dataset.bg + '")';
    pics.forEach(function (x) { x.classList.toggle('on', x === p); });
    mPv.querySelector('p').textContent = ('0' + (i + 1)).slice(-2) + ' — ' + mLinks[i].textContent;
  }
  mLinks.forEach(function (a, i) {
    a.addEventListener('mouseenter', function () { mShow(i); });
    a.addEventListener('focus', function () { mShow(i); });
  });
  function mToggle() {
    if (!sheet.open) {
      var cur = 0;
      mLinks.forEach(function (a, i) { if (a.hasAttribute('aria-current')) cur = i; });
      sheet.show(); document.body.style.overflow = 'hidden'; mShow(cur);
      return;
    }
    sheet.classList.add('closing');
    setTimeout(function () { sheet.classList.remove('closing'); sheet.close(); document.body.style.overflow = ''; }, 420);
  }
  document.querySelectorAll('[data-menu]').forEach(function (b) { b.addEventListener('click', mToggle); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.open) mToggle(); });

  // 예약 띠: 날짜·박·인원 → 문자 한 통
  document.querySelectorAll('form.ask').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var d = f.date.value, n = f.nights.value, p = f.people.value, name = f.dataset.name, tel = f.dataset.sms;
      var when = d ? d.replace(/-/g, '.').slice(2) + ' 입실' : '날짜 미정';
      var body = name + ' 예약 문의드립니다. ' + when + ', ' + n + '박, ' + p + '명. 빈 날짜와 요금 알려 주세요.';
      location.href = 'sms:' + tel + '?&body=' + encodeURIComponent(body);
    });
  });

  // 사진 크게 보기: 이전·다음 버튼, 옆으로 밀기, 화살표 키(버튼이 없는 화면은 닫기만)
  var lb = document.querySelector('dialog.lb');
  if (lb) {
    var img = lb.querySelector('img'), cnt = lb.querySelector('.cnt'), all = [].slice.call(document.querySelectorAll('[data-full]')), at = 0;
    var show = function (i) {
      at = (i + all.length) % all.length;
      var b = all[at]; img.src = b.dataset.full; img.alt = b.querySelector('img').alt;
      if (cnt) cnt.textContent = (at + 1) + ' / ' + all.length;
    };
    all.forEach(function (b, i) { b.addEventListener('click', function () { show(i); lb.showModal(); }); });
    lb.addEventListener('click', function (e) {
      var c = e.target.classList;
      if (c.contains('prev')) show(at - 1);
      else if (c.contains('next')) show(at + 1);
      else if (e.target === lb || e.target.tagName === 'BUTTON') lb.close();
    });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null || !lb.querySelector('.next')) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1));
    });
  }
})();
