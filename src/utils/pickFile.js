export function pickFile({ accept = "image/*", multiple = false, onFiles }) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.multiple = multiple;
  input.style.position = "fixed";
  input.style.top = "-9999px";
  input.style.opacity = "0";

  const cleanup = () => {
    input.removeEventListener("change", handleChange);
    window.removeEventListener("focus", handleFocus);
    if (input.parentNode) input.parentNode.removeChild(input);
  };

  const handleChange = (e) => {
    onFiles(e.target.files);
    cleanup();
  };

  // If the user cancels without picking anything, "change" never fires.
  // When the tab regains focus (picker closed), clean up shortly after.
  const handleFocus = () => setTimeout(cleanup, 1000);

  input.addEventListener("change", handleChange);
  window.addEventListener("focus", handleFocus, { once: true });

  document.body.appendChild(input);
  input.click();
}