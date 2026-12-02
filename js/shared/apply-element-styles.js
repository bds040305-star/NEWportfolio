(() => {
  const link = document.querySelector("link[data-element-styles]");
  if (!link?.sheet) return;
  // Layout and animation code reads and writes element.style. Restore the
  // declarations before it runs so their cascade priority stays the same.
  const declarations = new Map(
    Array.from(link.sheet.cssRules, rule => [
      rule.selectorText,
      rule.style.cssText.replace(/url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)/g, (_, doubleQuoted, singleQuoted, unquoted) => {
        const url = doubleQuoted ?? singleQuoted ?? unquoted.trim();
        return url.startsWith("#") ? `url("${url}")` : `url("${new URL(url, link.href).href}")`;
      })
    ])
  );
  for (const element of document.querySelectorAll("[data-element-style]")) {
    const selector = `[data-element-style="${element.dataset.elementStyle}"]`;
    const style = declarations.get(selector);
    if (style) element.style.cssText = style;
    element.removeAttribute("data-element-style");
  }
})();
