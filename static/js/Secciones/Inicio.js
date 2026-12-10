(() => {
  const slides = $$(".carousel-slide");
  const dots = $("#carouselDots");
  const prevBtn = $("#prevSlide");
  const nextBtn = $("#nextSlide");
  if (!slides.length || !dots || !prevBtn || !nextBtn) return;

  let slideIndex = 0;
  let slideTimer;

  function showSlide(index) {
    slideIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("active", i === slideIndex));
    dots.querySelectorAll("button").forEach((dot, i) => {
      dot.classList.toggle("active", i === slideIndex);
      dot.setAttribute("aria-pressed", String(i === slideIndex));
    });
  }

  function restartSlideTimer() {
    clearInterval(slideTimer);
    slideTimer = setInterval(() => showSlide(slideIndex + 1), 6500);
  }

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Ver destacado ${i + 1}`);
    dot.addEventListener("click", () => {
      showSlide(i);
      restartSlideTimer();
    });
    dots.append(dot);
  });

  prevBtn.addEventListener("click", () => {
    showSlide(slideIndex - 1);
    restartSlideTimer();
  });

  nextBtn.addEventListener("click", () => {
    showSlide(slideIndex + 1);
    restartSlideTimer();
  });

  showSlide(0);
  restartSlideTimer();
})();