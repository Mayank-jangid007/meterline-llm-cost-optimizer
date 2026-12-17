/* Meterline embeddable widget.
   Usage: <script src="https://meterline-llm-cost-optimizer.vercel.app/widget.js" data-meterline async></script>
   Replaces itself with a responsive iframe of the mini calculator. */
(function () {
  var script = document.currentScript;
  if (!script) return;
  var origin = new URL(script.src).origin;
  var frame = document.createElement("iframe");
  frame.src = origin + "/widget";
  frame.title = "Meterline LLM cost estimator";
  frame.loading = "lazy";
  frame.style.cssText =
    "width:100%;max-width:640px;height:520px;border:1px solid #262626;border-radius:12px;background:#000;display:block";
  script.parentNode.insertBefore(frame, script.nextSibling);
})();
