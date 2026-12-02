/* ==============================================================
   CHÙA MỘT CỘT – WEBSITE DU LỊCH VĂN HÓA
   JavaScript chính
   ============================================================== */

// Xử lý fallback ảnh ẩm thực nếu file chính không tồn tại
function handleFoodImageError(img, altSrc) {
  if (altSrc && !img.dataset.altTried) {
    img.dataset.altTried = 'true';
    img.src = altSrc;
  } else {
    img.style.display = 'none';
    var fallback = img.nextElementSibling;
    if (!fallback || !fallback.classList.contains('food__image-fallback')) {
      var picture = img.parentElement;
      if (picture && picture.tagName === 'PICTURE') {
        fallback = picture.nextElementSibling;
      }
    }
    if (fallback && fallback.classList.contains('food__image-fallback')) {
      fallback.style.display = 'flex';
    }
  }
}

function hydrateLazyImage(container) {
  container.querySelectorAll('source[data-srcset]').forEach(function (source) {
    source.srcset = source.getAttribute('data-srcset');
    source.removeAttribute('data-srcset');
  });
  container.querySelectorAll('img[data-src]').forEach(function (img) {
    img.src = img.getAttribute('data-src');
    img.removeAttribute('data-src');
  });
  container.querySelectorAll('video[data-poster]').forEach(function (video) {
    video.poster = video.getAttribute('data-poster');
    video.removeAttribute('data-poster');
  });
}

// Chờ DOM tải xong trước khi chạy script
document.addEventListener('DOMContentLoaded', function () {

  /* ==========================================================
     1. NAVBAR – Toggle menu trên mobile
     ========================================================== */
  const navToggle = document.getElementById('navToggle');
  const navMenu   = document.getElementById('navMenu');
  const navLinks  = document.querySelectorAll('.navbar__link');
  const navbar    = document.getElementById('navbar');

  // Mở / đóng menu khi nhấn nút hamburger
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('open');
    });
  }

  // Đóng menu khi nhấn vào link trong menu (mobile)
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      navToggle.classList.remove('active');
      navMenu.classList.remove('open');
    });
  });

  // Đóng menu khi nhấn ra ngoài (mobile)
  document.addEventListener('click', function (e) {
    if (navMenu && navMenu.classList.contains('open')) {
      if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
        navToggle.classList.remove('active');
        navMenu.classList.remove('open');
      }
    }
  });

  /* ==========================================================
     2. NAVBAR – Thêm bóng khi cuộn trang
     ========================================================== */
  function handleNavbarScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  }

  /* ==========================================================
     3. NAVBAR – Highlight link đang active theo vị trí cuộn
     ========================================================== */
  const sections = document.querySelectorAll('section[id]');

  function highlightActiveLink() {
    var scrollPos = window.scrollY + 100; // offset cho navbar

    sections.forEach(function (section) {
      var sectionTop    = section.offsetTop;
      var sectionHeight = section.offsetHeight;
      var sectionId     = section.getAttribute('id');

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        // Bỏ class active khỏi tất cả link
        navLinks.forEach(function (link) {
          link.classList.remove('active');
        });

        // Thêm class active cho link tương ứng
        var activeLink = document.querySelector('.navbar__link[href="#' + sectionId + '"]');
        if (activeLink) {
          activeLink.classList.add('active');
        }
      }
    });
  }

  /* ==========================================================
     4. NÚT CUỘN LÊN ĐẦU TRANG (Scroll to Top)
     ========================================================== */
  var scrollTopBtn = document.getElementById('scrollTopBtn');

  function toggleScrollTopBtn() {
    if (window.scrollY > 400) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==========================================================
     5. ANIMATION – Hiệu ứng xuất hiện khi cuộn (Intersection Observer)
     ========================================================== */
  var animatedElements = document.querySelectorAll('.animate-on-scroll');

  // Kiểm tra trình duyệt hỗ trợ IntersectionObserver
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Ngừng theo dõi phần tử đã hiện (tối ưu hiệu năng)
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,       // Kích hoạt khi 10% phần tử xuất hiện
      rootMargin: '0px 0px -50px 0px'  // Kích hoạt sớm hơn 50px
    });

    animatedElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Fallback: nếu trình duyệt không hỗ trợ, hiển thị tất cả luôn
    animatedElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ==========================================================
     6. LIGHTBOX – Xem ảnh phóng to
     ========================================================== */
  var lightbox      = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightboxImage');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.querySelector('.lightbox__close');
  var galleryItems  = document.querySelectorAll('.gallery__item');

  /* Chỉ tải ảnh ngoài màn hình đầu tiên & poster video khi người dùng sắp cuộn tới */
  var lazyContainers = document.querySelectorAll('.gallery__item, .lazy-media');
  if ('IntersectionObserver' in window) {
    var galleryLazyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          hydrateLazyImage(entry.target);
          galleryLazyObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '200px 0px', threshold: 0.01 });

    lazyContainers.forEach(function (item) {
      galleryLazyObserver.observe(item);
    });
  } else {
    lazyContainers.forEach(hydrateLazyImage);
  }

  /* Tạm dừng hiệu ứng xoay vòng quang luân khi cuộn khỏi Hero Section để tiết kiệm GPU/pin */
  var heroSection = document.getElementById('trang-chu');
  if (heroSection && 'IntersectionObserver' in window) {
    var heroVisibilityObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        heroSection.classList.toggle('hero--offscreen', !entry.isIntersecting);
      });
    }, { threshold: 0.01 });
    heroVisibilityObserver.observe(heroSection);
  }

  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var lightboxCounter = document.getElementById('lightboxCounter');
  var currentGalleryIndex = 0;

  function showGalleryItem(index) {
    if (!galleryItems.length) return;
    currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentGalleryIndex];
    hydrateLazyImage(item);

    var img = item.querySelector('img');
    var caption = img ? (img.getAttribute('alt') || '') : (item.getAttribute('data-caption') || '');
    var webpSource = item.querySelector('source[type="image/webp"]');
    var imageSrc = '';

    if (webpSource) {
      imageSrc = webpSource.srcset || webpSource.getAttribute('data-srcset') || '';
    }
    if (!imageSrc && img) {
      imageSrc = img.currentSrc || img.src || img.getAttribute('data-src') || '';
    }

    if (lightboxCounter) {
      lightboxCounter.textContent = (currentGalleryIndex + 1) + ' / ' + galleryItems.length;
    }

    if (img && imageSrc && imageSrc.indexOf('data:image/svg+xml') !== 0) {
      lightboxImage.src = imageSrc;
      lightboxImage.alt = caption;
      lightboxCaption.textContent = caption;
    } else {
      lightboxCaption.textContent = caption || 'Ảnh chưa được thêm';
      lightboxImage.src = '';
      lightboxImage.alt = '';
    }

    lightbox.classList.remove('lightbox--single');
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden'; // Khóa cuộn trang
  }

  // Mở Lightbox ở chế độ 1 ảnh đơn (cho nút ảnh nhóm nổi)
  function openSingleLightbox(src, caption) {
    if (!lightbox || !lightboxImage || !src) return;
    lightboxImage.src = src;
    lightboxImage.alt = caption || '';
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || '';
    }
    lightbox.classList.add('lightbox--single', 'active');
    document.body.style.overflow = 'hidden';
  }

  // Mở lightbox khi nhấn vào ảnh
  galleryItems.forEach(function (item, idx) {
    item.addEventListener('click', function () {
      showGalleryItem(idx);
    });
  });

  // Đóng lightbox
  function closeLightbox() {
    lightbox.classList.remove('active', 'lightbox--single');
    document.body.style.overflow = '';
    lightboxImage.src = '';
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', function (e) {
      e.stopPropagation();
      showGalleryItem(currentGalleryIndex - 1);
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', function (e) {
      e.stopPropagation();
      showGalleryItem(currentGalleryIndex + 1);
    });
  }

  // Đóng lightbox khi nhấn ra ngoài ảnh
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.classList.contains('lightbox__stage')) {
        closeLightbox();
      }
    });

    // Hỗ trợ vuốt trái/phải chuyển ảnh trên điện thoại
    var touchStartX = 0;
    lightbox.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
      }
    }, { passive: true });

    lightbox.addEventListener('touchend', function (e) {
      if (!lightbox.classList.contains('active') || lightbox.classList.contains('lightbox--single')) return;
      if (!e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        showGalleryItem(dx < 0 ? currentGalleryIndex + 1 : currentGalleryIndex - 1);
      }
    }, { passive: true });
  }

  // Đóng / chuyển ảnh bằng bàn phím (Escape, mũi tên trái/phải)
  document.addEventListener('keydown', function (e) {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (!lightbox.classList.contains('lightbox--single')) {
      if (e.key === 'ArrowLeft') {
        showGalleryItem(currentGalleryIndex - 1);
      } else if (e.key === 'ArrowRight') {
        showGalleryItem(currentGalleryIndex + 1);
      }
    }
  });

  /* ==========================================================
     6B. FLOATING PHOTO BUTTON – Nút ảnh nhóm nổi + xem toàn cảnh
     ========================================================== */
  var floatingPhotoBtn     = document.getElementById('floatingPhotoBtn');
  var floatingPhotoCard    = document.getElementById('floatingPhotoCard');
  var floatingPhotoClose   = document.getElementById('floatingPhotoClose');
  var floatingPhotoTrigger = document.getElementById('floatingPhotoTrigger');
  var floatingPhotoImg     = document.getElementById('floatingPhotoImg');
  var floatingPhotoCaption = document.getElementById('floatingPhotoCaption');

  function setFloatingPhotoOpen(isOpen) {
    if (!floatingPhotoBtn || !floatingPhotoCard) return;
    if (isOpen && floatingPhotoImg) {
      var realSrc = floatingPhotoImg.getAttribute('data-src');
      if (realSrc) {
        floatingPhotoImg.src = realSrc;
        floatingPhotoImg.removeAttribute('data-src');
      }
    }
    floatingPhotoCard.classList.toggle('open', isOpen);
    floatingPhotoBtn.classList.toggle('active', isOpen);
    floatingPhotoBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    floatingPhotoCard.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  }

  if (floatingPhotoBtn && floatingPhotoCard) {
    floatingPhotoBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setFloatingPhotoOpen(!floatingPhotoCard.classList.contains('open'));
    });

    if (floatingPhotoClose) {
      floatingPhotoClose.addEventListener('click', function () {
        setFloatingPhotoOpen(false);
      });
    }

    if (floatingPhotoTrigger && floatingPhotoImg) {
      floatingPhotoTrigger.addEventListener('click', function () {
        var imgSrc = floatingPhotoImg.currentSrc || floatingPhotoImg.src;
        var capText = floatingPhotoCaption ? floatingPhotoCaption.textContent.trim() : floatingPhotoImg.alt;
        setFloatingPhotoOpen(false);
        openSingleLightbox(imgSrc, capText);
      });
    }

    // Đóng khung ảnh nhỏ khi chạm ra ngoài
    document.addEventListener('click', function (e) {
      if (floatingPhotoCard.classList.contains('open')) {
        if (!floatingPhotoCard.contains(e.target) && !floatingPhotoBtn.contains(e.target)) {
          setFloatingPhotoOpen(false);
        }
      }
    });

    // Đóng khung ảnh nhỏ bằng phím Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && floatingPhotoCard.classList.contains('open')) {
        setFloatingPhotoOpen(false);
      }
    });
  }

  /* ==========================================================
     7. SMOOTH SCROLL – Cuộn mượt cho anchor links
     ========================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;

      var targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ==========================================================
     8. CHỐNG CLICK NHANH (Debounce) cho các sự kiện scroll
     ========================================================== */
  // Gộp các hàm scroll vào một handler duy nhất để tối ưu
  var ticking = false;

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        handleNavbarScroll();
        highlightActiveLink();
        toggleScrollTopBtn();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* ==========================================================
     9. ẨM THỰC – Bắt sự kiện lỗi tải ảnh và kích hoạt fallback
     ========================================================== */
  document.querySelectorAll('.food__img').forEach(function (img) {
    // Nếu ảnh đã hoàn tất tải nhưng bị lỗi (naturalWidth === 0)
    if (img.complete && img.naturalWidth === 0) {
      var altSrc = img.getAttribute('data-alt-src');
      handleFoodImageError(img, altSrc);
    }
    img.addEventListener('error', function () {
      var altSrc = img.getAttribute('data-alt-src');
      handleFoodImageError(img, altSrc);
    });
  });

}); // END DOMContentLoaded

/* ==============================================================
   10. HIỆU ỨNG TUYẾT RƠI NHẸ NHÀNG (Pure Vanilla JS + Canvas)
   - 1 phần tử <canvas> duy nhất, không tạo nhiều DOM
   - Giảm số bông tuyết trên tablet/mobile
   - Tự động tắt khi bật prefers-reduced-motion
   - Tạm dừng khi ẩn tab và dọn dẹp tài nguyên khi rời trang
   - Khởi tạo sau khi trang tải xong để không ảnh hưởng ảnh/video
   ============================================================== */
(function initGentleSnowfall() {
  var motionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  var canvas = null;
  var ctx = null;
  var sprite = null;
  var flakes = [];
  var rafId = null;
  var resizeTimer = null;
  var width = 0;
  var height = 0;
  var lastTime = 0;
  var elapsed = 0;
  var isRunning = false;

  // Tạo sẵn ảnh bông tuyết nhỏ màu trắng với viền mờ rất nhẹ
  // giúp tuyết vừa sáng tự nhiên trên nền tối, vừa dịu mắt trên nền vàng kem
  function createFlakeSprite() {
    var size = 28;
    var half = size / 2;
    var offscreen = document.createElement('canvas');
    offscreen.width = size;
    offscreen.height = size;
    var sctx = offscreen.getContext('2d');
    if (!sctx) return null;

    // Quầng bóng nhẹ để bông tuyết trắng vẫn thấy rõ dịu dàng trên nền vàng kem (#FFF8E7)
    var halo = sctx.createRadialGradient(half, half, 3, half, half, half);
    halo.addColorStop(0, 'rgba(110, 88, 66, 0.34)');
    halo.addColorStop(0.58, 'rgba(110, 88, 66, 0.14)');
    halo.addColorStop(1, 'rgba(110, 88, 66, 0)');
    sctx.fillStyle = halo;
    sctx.beginPath();
    sctx.arc(half, half, half, 0, Math.PI * 2);
    sctx.fill();

    // Lõi bông tuyết màu trắng mềm mại
    var core = sctx.createRadialGradient(half, half, 0, half, half, half * 0.78);
    core.addColorStop(0, 'rgba(255, 255, 255, 1)');
    core.addColorStop(0.68, 'rgba(255, 255, 255, 0.95)');
    core.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sctx.fillStyle = core;
    sctx.beginPath();
    sctx.arc(half, half, half * 0.78, 0, Math.PI * 2);
    sctx.fill();

    return offscreen;
  }

  var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn && conn.saveData) return; // Tắt hiệu ứng trang trí nếu bật Tiết kiệm dữ liệu

  var isLowEndDevice = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
    || (navigator.deviceMemory && navigator.deviceMemory <= 2);

  function getTargetFlakeCount(viewportWidth) {
    var base = viewportWidth < 768 ? 12 : (viewportWidth < 1024 ? 20 : 32);
    return isLowEndDevice ? Math.max(8, Math.round(base * 0.65)) : base;
  }

  function createFlake(randomY) {
    var radius = 2.0 + Math.random() * 2.4; // 2.0px – 4.4px
    var sizeFactor = (radius - 2.0) / 2.4;  // 0..1 (bông lớn hơn rơi nhanh hơn đôi chút)
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -(radius * 2 + Math.random() * 20),
      radius: radius,
      opacity: 0.50 + Math.random() * 0.42, // 0.50 – 0.92
      vy: 18 + sizeFactor * 18 + Math.random() * 8, // 18 – 44 px/giây (rơi chậm)
      drift: -3 + Math.random() * 8,        // Gió nhẹ tự nhiên
      swayAmp: 7 + Math.random() * 13,      // Biên độ đung đưa ngang
      swaySpeed: 0.45 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2
    };
  }

  function syncFlakeCount() {
    var target = getTargetFlakeCount(width);
    if (flakes.length < target) {
      while (flakes.length < target) {
        flakes.push(createFlake(true));
      }
    } else if (flakes.length > target) {
      flakes.length = target;
    }
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    syncFlakeCount();
  }

  function handleResize() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 150);
  }

  function renderFrame(timestamp) {
    if (!isRunning || !ctx) return;

    if (!lastTime) lastTime = timestamp;
    var dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    elapsed += dt;

    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt;
      f.x += (f.drift + Math.sin(f.phase + elapsed * f.swaySpeed) * f.swayAmp) * dt;

      // Khi rơi quá đáy màn hình, đưa lên đỉnh ở vị trí ngẫu nhiên mới
      if (f.y > height + f.radius * 3) {
        f.y = -f.radius * 3;
        f.x = Math.random() * width;
      }

      // Cuốn vòng nhẹ khi lệch qua cạnh trái/phải
      if (f.x > width + f.radius * 3) {
        f.x = -f.radius * 3;
      } else if (f.x < -f.radius * 3) {
        f.x = width + f.radius * 3;
      }

      ctx.globalAlpha = f.opacity;
      if (sprite) {
        var drawSize = f.radius * 3.4;
        ctx.drawImage(sprite, f.x - drawSize / 2, f.y - drawSize / 2, drawSize, drawSize);
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function pauseLoop() {
    isRunning = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTime = 0;
  }

  function resumeLoop() {
    if (isRunning || !canvas || document.hidden) return;
    if (motionQuery && motionQuery.matches) return;
    isRunning = true;
    lastTime = 0;
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      pauseLoop();
    } else {
      resumeLoop();
    }
  }

  function destroySnow() {
    pauseLoop();
    if (resizeTimer) {
      clearTimeout(resizeTimer);
      resizeTimer = null;
    }
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    if (canvas && canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
    canvas = null;
    ctx = null;
    sprite = null;
    flakes = [];
  }

  function startSnow() {
    if (canvas || (motionQuery && motionQuery.matches)) return;

    canvas = document.createElement('canvas');
    canvas.className = 'snow-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    ctx = canvas.getContext('2d');
    if (!ctx) {
      destroySnow();
      return;
    }

    sprite = createFlakeSprite();
    resizeCanvas();

    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    resumeLoop();
  }

  function handleMotionPreferenceChange(e) {
    if (e.matches) {
      destroySnow();
    } else {
      startSnow();
    }
  }

  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotionPreferenceChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(handleMotionPreferenceChange);
    }
  }

  window.addEventListener('pagehide', destroySnow);

  // Khởi tạo nhẹ sau khi DOM sẵn sàng để không ảnh hưởng đến tải ảnh/video
  function scheduleStart() {
    if (motionQuery && motionQuery.matches) return;
    setTimeout(startSnow, 100);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleStart, { once: true });
  } else {
    scheduleStart();
  }
})();

