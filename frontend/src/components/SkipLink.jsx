/**
 * First focusable control on every page. Hidden until you Tab, then jumps
 * past the header/sidebar straight to `#main-content`.
 *
 * `href="#main-content"` alone only scrolls — it does not move keyboard
 * focus. Focusing the target (which is why every <main> has tabIndex={-1})
 * is what actually skips the nav for keyboard users.
 */
function SkipLink() {
  return (
    <a
      href="#main-content"
      className="skip-link"
      onClick={(e) => {
        const main = document.getElementById("main-content");
        if (!main) return;
        e.preventDefault();
        main.focus();
      }}
    >
      Skip to content
    </a>
  );
}

export default SkipLink;
