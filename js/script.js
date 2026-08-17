/**
 * Webフォント読み込み完了後に callback を1回だけ実行
 */
function waitWebFont(callback) {
  let called = false;

  const done = () => {
    if (called) return;
    called = true;
    setTimeout(() => {
      callback();
    }, 1000);
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(done);
    return;
  }
  if (document.documentElement.classList.contains('wf-active')) {
    done();
    return;
  }
  const observer = new MutationObserver(() => {
    if (document.documentElement.classList.contains('wf-active')) {
      observer.disconnect();
      done();
    }
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });

  setTimeout(() => {
    observer.disconnect();
    done();
  }, 2000);
}

document.addEventListener('DOMContentLoaded', () => {
  history.scrollRestoration = 'auto';

  if (!document.querySelector('.f-left')) {
    const videos = document.querySelectorAll('.movie video');
    videos.forEach((video) => {
      const tryPlay = () => {
        video.play().catch((err) => {
          showControls(video);
        });
      };
      video.addEventListener('error', (e) => {
        showControls(video);
      });
      video.addEventListener('playing', () => {
        video.removeAttribute('controls');
      });
      tryPlay();
    });
    function showControls(video) {
      if (!video.hasAttribute('controls')) {
        video.setAttribute('controls', '');
        video.classList.add('show-controls');
      }
    }
  }

  const targetImgs = document.querySelectorAll('.first-target-img img');
  let loadedCount = 0;
  if (targetImgs.length > 0) {
    targetImgs.forEach((img) => {
      const onLoaded = () => {
        loadedCount++;
        checkLoaded();
      };
      if (img.complete && img.naturalWidth > 0) {
        onLoaded();
      } else {
        img.addEventListener('load', onLoaded);
      }
    });
  } else {
    checkLoaded();
  }

  function checkLoaded() {
    if (loadedCount === targetImgs.length) {
      waitWebFont(() => {
        document.querySelector('.f-container').classList.add('show');
        setTimeout(() => {
          document.querySelectorAll('.fv').forEach((el) => {
            el.classList.add('showed');
            // FV内のアニメーション要素を発火
            el.querySelectorAll('.anim').forEach((a) => a.classList.add('showed'));
          });
          // PC左右カラムをファーストビューからフェード表示
          document.querySelectorAll('.pc_left, .pc_right').forEach((el) => {
            el.classList.add('showed');
          });
          resetAll();
        }, 1000);
      });
    }
  }
});

$(function () {
  if (document.querySelector('.lazy')) {
    var lazyLoadInstance = new LazyLoad({
      elements_selector: '.lazy',
    });
  }
  document.querySelectorAll('.js_movie').forEach((el) => {
    el.parentNode.addEventListener('click', (parentTag) => {
      if (el.pause) {
        el.play();
      }
    });
  });

  const lpMovie = document.querySelector('.movie__area video');
  const lpMovieBtn = document.querySelector('.movie__area .movie__btn');
  const toggleAudio = () => {
    if (lpMovie) lpMovie.muted = !lpMovie.muted;
  };
  const toggleSoundChange = () => {
    toggleAudio();
    if (lpMovieBtn) lpMovieBtn.classList.toggle('off');
  };
  if (lpMovieBtn) {
    lpMovieBtn.addEventListener('click', toggleSoundChange);
  }
});

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({
  ignoreMobileResize: true,
});

let inviewTriggers = [];

function startInView() {
  inviewTriggers.forEach((t) => t.kill());
  inviewTriggers = [];

  const settings = [
    {
      selector: '.anim',
      classToAdd: 'showed',
      threshold: 0.3,
      reverse: false,
    },
    {
      selector: '.js_movie',
      classToAdd: 'showed',
      threshold: 0.5,
      reverse: false,
    },
  ];

  settings.forEach((setting) => {
    const elements = document.querySelectorAll(setting.selector);
    if (!elements.length) return;

    elements.forEach((el) => {
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: () => `top top+=${(1 - setting.threshold) * 100}% `,
        end: 'bottom top',
        invalidateOnRefresh: true,
        onEnter: () => {
          el.classList.add(setting.classToAdd);
          if (setting.selector === '.js_movie' && el.tagName === 'VIDEO') {
            el.play().catch(() => {});
          }
        },
      });
      inviewTriggers.push(trigger);
    });
  });
}

function resetAll() {
  inviewTriggers.forEach((t) => t.kill());
  inviewTriggers = [];
  setTimeout(() => {
    startInView();
  }, 1200);
  ScrollTrigger.refresh();
}

window.addEventListener('load', () => {
  resetAll();
});

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resetAll();
  }, 200);
});

// Swiper スライダー設定
let swiperInstances = [];

function initSwiper($el) {
  if ($el.data('swiper-initialized')) return;

  let type = $el.data('swiper-type') || 'default';
  let options = {};
  let hasAutoplay = false;

  switch (type) {
    case 'fade-slide':
      options = {
        loop: true,
        effect: 'fade',
        slidesPerView: 'auto',
        centeredSlides: true,
        fadeEffect: {
          crossFade: true,
        },
        speed: 1200,
        autoplay: {
          delay: 4000,
          disableOnInteraction: false,
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true,
        },
      };
      hasAutoplay = true;
      break;
    default:
      options = {
        loop: true,
        slidesPerView: 1,
      };
      hasAutoplay = false;
  }

  let paginationEl = $el.find('.swiper-pagination')[0];
  if (paginationEl) {
    options.pagination = { el: paginationEl, clickable: true };
  }
  let nextEl = $el.find('.swiper-next')[0];
  let prevEl = $el.find('.swiper-prev')[0];
  if (nextEl && prevEl) {
    options.navigation = { nextEl: nextEl, prevEl: prevEl };
  }

  let swiper = new Swiper($el[0], options);
  $el.data('swiper-initialized', true);
  $el.data('swiper-instance', swiper);
  $el.data('has-autoplay', hasAutoplay);
  swiperInstances.push(swiper);

  if (hasAutoplay) {
    swiper.autoplay.stop();
  }
}

$(function () {
  $('.swiper').each(function () {
    initSwiper($(this));
  });

  let observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
        let $target = $(mutation.target);
        if ($target.hasClass('showed') && $target.hasClass('swiper')) {
          let swiper = $target.data('swiper-instance');
          let hasAutoplay = $target.data('has-autoplay');
          let slideStarted = $target.data('autoplay-started');

          if (swiper && hasAutoplay && !slideStarted) {
            swiper.autoplay.start();
            $target.data('autoplay-started', true);
          }
        }
      }
    });
  });

  $('.swiper').each(function () {
    observer.observe(this, { attributes: true });
  });

  let resizeTimerSwiper;
  $(window).on('resize', function () {
    clearTimeout(resizeTimerSwiper);
    resizeTimerSwiper = setTimeout(function () {
      $('.swiper').each(function () {
        let $el = $(this);
        let swiper = $el.data('swiper-instance');
        if (swiper) {
          swiper.destroy(true, true);
          $el.removeData('swiper-initialized');
          $el.removeData('autoplay-started');
          initSwiper($el);
        }
      });
    }, 300);
  });
});

// .item.brの後ろにbrタグ追加
document.addEventListener('DOMContentLoaded', () => {
  const brItems = document.querySelectorAll('.credit .item.br');
  brItems.forEach((el) => {
    const span = document.createElement('span');
    span.className = 'br-line';
    el.after(span);
  });
});

// 画像を1回クリックするとクレジットを表示し、2回目でリンク先へ遷移
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.sec__box').forEach((box) => {
    if (!box.querySelector('.sec__credit')) return;

    box.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', (e) => {
        if (link.closest('.sec__credit')) return;
        if (!box.classList.contains('active')) {
          e.preventDefault();
          box.classList.add('active');
        }
      });
    });
  });
});
