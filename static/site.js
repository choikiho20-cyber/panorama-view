// 상단 바 색, 등장, 폰 메뉴, 예약 문자, 사진 크게 보기 — 라이브러리 없음
(function () {
  var top = document.querySelector('.top'), hero = document.querySelector('.hero');
  if (top) {
    if (!hero) top.classList.add('solid');
    else new IntersectionObserver(function (e) { top.classList.toggle('solid', !e[0].isIntersecting); }, { rootMargin: '-76px 0px 0px 0px' }).observe(hero);
  }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
  document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });

  var sheet = document.querySelector('.sheet');
  document.querySelectorAll('[data-menu]').forEach(function (b) {
    b.addEventListener('click', function () { if (sheet.open) sheet.close(); else sheet.show(); document.body.style.overflow = sheet.open ? 'hidden' : ''; });
  });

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
