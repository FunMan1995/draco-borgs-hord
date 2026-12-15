(function () {
  var details = document.querySelectorAll("details.latest");
  for (var i = 0; i < details.length; i++) {
    details[i].addEventListener("toggle", onToggle);
    details[i].querySelector("summary").addEventListener("click", onSummaryClick);
  }

  function onSummaryClick(event) {
    var block = event.currentTarget.parentElement;
    setTimeout(function () {
      load(block);
    }, 0);
  }

  function onToggle(event) {
    load(event.currentTarget);
  }

  function load(block) {
    if (!block.open) return;
    var frame = block.querySelector("iframe");
    if (!frame || frame.getAttribute("src")) return;
    frame.setAttribute("src", frame.getAttribute("data-src"));
  }
})();
