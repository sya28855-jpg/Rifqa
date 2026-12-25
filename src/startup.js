function showRetry() {
  const box = document.getElementById("startup");
  if (box)
    box.innerHTML =
      'استغرق التحميل وقتًا أطول من المعتاد. <button onclick="location.reload()">إعادة المحاولة</button>';
}
setTimeout(showRetry, 15000);
window.addEventListener("error", showRetry);
