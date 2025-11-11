$(document).ready(function () {


  $(function () {
    var ChatDiv = $('.offcanvas-body');
    var height = ChatDiv[0].scrollHeight;
    ChatDiv.scrollTop(height);
    });



  var HeadH = $("#header").outerHeight();

  var scrollWindow = function () {
    $(window).on("load scroll", function () {
      var navbar = $("#header");

      if ($(this).scrollTop() > 250) {
        if (!navbar.hasClass("is-sticky")) {
          navbar.addClass("is-sticky");
          $("body").css("padding-top", HeadH);
        }
      }
      if ($(this).scrollTop() < 250) {
        if (navbar.hasClass("is-sticky")) {
          navbar.removeClass("is-sticky");
          $("body").css("padding-top", 0);
        }
      }
      if ($(this).scrollTop() > 250) {
        if (!navbar.hasClass("awake")) {
          navbar.addClass("awake");
        }
      }
      if ($(this).scrollTop() < 50) {
        if (navbar.hasClass("awake")) {
          navbar.removeClass("awake");
        }
      }
     
    });
  };
  scrollWindow();

  var btn = $("#top-button");

  $(window).scroll(function () {
    if ($(window).scrollTop() > 300) {
      btn.addClass("show");
    } else {
      btn.removeClass("show");
    }
  });

  btn.on("click", function (e) {
    e.preventDefault();
    $("html, body").animate({ scrollTop: 0 }, "300");
  });



  $(".navbar-toggler").click(function () {
    $(this).toggleClass("menu-opened");
    $("#header .collapse:not(.show)").toggleClass("menu-show");
    $("body").toggleClass("scroll-off");
    $(".overlay").fadeToggle();
  });

  $(".overlay").click(function () {
    $(this).fadeToggle();
    $("#header .collapse:not(.show)").toggleClass("menu-show");
    $("body").toggleClass("scroll-off");
    $(".navbar-toggler").toggleClass("menu-opened");
  });

  $(window).on("resize", function (e) {
    checkScreenSize();
  });
  var logo = $(".navbar-brand img").attr("src");

  checkScreenSize();
  function checkScreenSize() {
    var newWindowWidth = $(window).width();
    if (newWindowWidth <= 991) {
      $("#header .collapse:not(.show)").find(".mobile_logo").remove();
      $("#header .collapse:not(.show)").append(
        "<div class='mobile_logo'>" + "<img src=" + logo + " alt=''>" + "</div>"
      );
    }
  }

  /* ======= Scroll back to top ======= */
  var progressPath = document.querySelector(
    ".progress-wrap .progress-circle path"
  );
  var pathLength = progressPath.getTotalLength();
  progressPath.style.transition = progressPath.style.WebkitTransition = "none";
  progressPath.style.strokeDasharray = pathLength + " " + pathLength;
  progressPath.style.strokeDashoffset = pathLength;
  progressPath.getBoundingClientRect();
  progressPath.style.transition = progressPath.style.WebkitTransition =
    "stroke-dashoffset 10ms linear";
  var updateProgress = function () {
    var scroll = $(window).scrollTop();
    var height = $(document).height() - $(window).height();
    var progress = pathLength - (scroll * pathLength) / height;
    progressPath.style.strokeDashoffset = progress;
  };
  updateProgress();
  $(window).scroll(updateProgress);
  var offset = 150;
  var duration = 550;
  jQuery(window).on("scroll", function () {
    if (jQuery(this).scrollTop() > offset) {
      jQuery(".progress-wrap").addClass("active-progress");
    } else {
      jQuery(".progress-wrap").removeClass("active-progress");
    }
  });
  jQuery(".progress-wrap").on("click", function (event) {
    event.preventDefault();
    jQuery("html, body").animate(
      {
        scrollTop: 0,
      },
      duration
    );
    return false;
  });


  $(function () {
    var $nav = $("nav.greedy");
    var $btn = $("nav.greedy button");
    var $vlinks = $("nav.greedy .links");
    var $hlinks = $("nav.greedy .hidden-links");

    var numOfItems = 0;
    var totalSpace = 0;
    var breakWidths = [];

    $vlinks.children().outerWidth(function (i, w) {
      totalSpace += w;
      numOfItems += 1;
      breakWidths.push(totalSpace);
    });

    var availableSpace, numOfVisibleItems, requiredSpace;

    function check() {
      availableSpace = $vlinks.width() - 10;
      numOfVisibleItems = $vlinks.children().length;
      requiredSpace = breakWidths[numOfVisibleItems - 1];

      if (requiredSpace > availableSpace) {
        $vlinks.children().last().prependTo($hlinks);
        numOfVisibleItems -= 1;
        check();
      } else if (availableSpace > breakWidths[numOfVisibleItems]) {
        $hlinks.children().first().appendTo($vlinks);
        numOfVisibleItems += 1;
      }
      $btn.attr("count", numOfItems - numOfVisibleItems);
      if (numOfVisibleItems === numOfItems) {
        $btn.addClass("hidden");
      } else $btn.removeClass("hidden");
    }

    $(window).resize(function () {
      check();
    });

    $btn.on("click", function () {
      $hlinks.toggleClass("hidden");
    });

    check();
  });


  var Wheight = $(window).height();
  var Hheight = $("#header").outerHeight();
  var Fheight = $(".footer_wrapper").outerHeight();

  var Innheight = Wheight - (Fheight + Hheight);

  $(".cms_section").css("min-height", Innheight);
});


var newWindowWidth = $(window).width();
if (newWindowWidth >= 991) {
  $(".theia-sticky").theiaStickySidebar({
    additionalMarginTop: 130,

  });
}

$(function () {
  $(".tsm-box").matchHeight({
 
  });
  $(".popular_serviCardBox").matchHeight();
  $(".popular_serviTitle").matchHeight();
  $(".card-box").matchHeight();
  $(".services_cardTitle").matchHeight();
});

var swiper = new Swiper(".review_Swiper_slide", {
  spaceBetween: 30,
  slidesPerView: 2,
  navigation: {
    nextEl: ".swiper-button-next",
    prevEl: ".swiper-button-prev",
  },

  breakpoints: {
    320: {
      slidesPerView: 1,
    },
    575: {
      slidesPerView: 1,
    },
    767: {
      slidesPerView: 1,
    },
    991: {
      slidesPerView: 2,
    },
    1200: {
      slidesPerView: 2,
    },
  },
});

var mySwiper = new Swiper(".featuredSwiper", {
  slidesPerView: 4,
  spaceBetween: 20,
 
  loop: false,
  navigation: {
    nextEl: ".swiper-button-next.outer-swiper",
    prevEl: ".swiper-button-prev.outer-swiper",
  },
  breakpoints: {
    320: {
      slidesPerView: 1,
    },
    480: {
      slidesPerView: 2,
    },
    576: {
      slidesPerView: 2,
    },
    992: {
      slidesPerView: 3,
    },
    1200: {
      slidesPerView: 4,
    },
  },
});
var mySwiper = new Swiper(".popularSwiper", {
  slidesPerView: 4,
  spaceBetween: 20,

  loop: false,
  navigation: {
    nextEl: ".swiper-button-next.popular-next",
    prevEl: ".swiper-button-prev.popular-prev",
  },
  breakpoints: {
    320: {
      slidesPerView: 1,
    },
    480: {
      slidesPerView: 2,
    },
    576: {
      slidesPerView: 2,
    },
    992: {
      slidesPerView: 3,
    },
    1200: {
      slidesPerView: 4,
    },
  },
});

$(".toggle-password").click(function () {
  $(this).toggleClass("password_show");
  var input = $($(this).attr("toggle"));
  if (input.attr("type") == "password") {
    input.attr("type", "text");
  } else {
    input.attr("type", "password");
  }
});
var swiper = new Swiper(".loginSwiper", {
  spaceBetween: 10,
  loop: true,
  navigation: {
    nextEl: ".swiper-button-next",
    prevEl: ".swiper-button-prev",
  },
  speed: 1000,
  autoplay: {
    delay: 2500,
    disableOnInteraction: false,
    disableOnInteraction: false,
    pauseOnMouseEnter: true,
  },
  pagination: {
    el: ".swiper-pagination",
    clickable: true,
  },
});

$(".toggle-password").click(function () {
  $(this).toggleClass("password_show");
  var input = $($(this).attr("toggle"));
  if (input.attr("type") == "password") {
    input.attr("type", "text");
  } else {
    input.attr("type", "password");
  }
});
var swiper = new Swiper(".loginSwiper", {
  spaceBetween: 10,
  loop: true,
  navigation: {
    nextEl: ".swiper-button-next",
    prevEl: ".swiper-button-prev",
  },
  speed: 1000,
  autoplay: {
    delay: 2500,
    disableOnInteraction: false,
    disableOnInteraction: false,
    pauseOnMouseEnter: true,
  },
  pagination: {
    el: ".swiper-pagination",
    clickable: true,
  },
});

$(document).ready(function () {
  $(".size_input").change(function () {
    $(".size_input").parent().removeClass("active");
    if ($(this).is(":checked")) {
      $(this).parent().addClass("active");
    } else {
      $(this).parent().removeClass("active");
    }
  });
});

var newWindowWidth = $(window).width();
if (newWindowWidth >= 991) {
  $(".theia-sticky").theiaStickySidebar({
    additionalMarginTop: 130,

  });
}

$(function () {
  $(".tsm-box").matchHeight({

  });
  $(".popular_serviCardBox").matchHeight();
  $(".popular_serviTitle").matchHeight();
  $(".card-box").matchHeight();
  $(".services_cardTitle").matchHeight();
});

var swiper = new Swiper(".review_Swiper_slide", {
  spaceBetween: 30,
  slidesPerView: 2,
  navigation: {
    nextEl: ".swiper-button-next",
    prevEl: ".swiper-button-prev",
  },

  breakpoints: {
    320: {
      slidesPerView: 1,
    },
    575: {
      slidesPerView: 1,
    },
    767: {
      slidesPerView: 1,
    },
    991: {
      slidesPerView: 2,
    },
    1200: {
      slidesPerView: 2,
    },
  },
});

var mySwiper = new Swiper(".featuredSwiper", {
  slidesPerView: 4,
  spaceBetween: 20,

  loop: false,
  navigation: {
    nextEl: ".swiper-button-next.outer-swiper",
    prevEl: ".swiper-button-prev.outer-swiper",
  },
  breakpoints: {
    320: {
      slidesPerView: 1,
    },
    480: {
      slidesPerView: 2,
    },
    576: {
      slidesPerView: 2,
    },
    992: {
      slidesPerView: 3,
    },
    1200: {
      slidesPerView: 4,
    },
  },
});
var mySwiper = new Swiper(".popularSwiper", {
  slidesPerView: 4,
  spaceBetween: 20,

  loop: false,
  navigation: {
    nextEl: ".swiper-button-next.popular-next",
    prevEl: ".swiper-button-prev.popular-prev",
  },
  breakpoints: {
    320: {
      slidesPerView: 1,
    },
    480: {
      slidesPerView: 2,
    },
    576: {
      slidesPerView: 2,
    },
    992: {
      slidesPerView: 3,
    },
    1200: {
      slidesPerView: 4,
    },
  },
});
