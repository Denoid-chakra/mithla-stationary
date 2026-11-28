(function (root) {
  "use strict";

  const borders = [
    { name: "Lotus Bloom", motif: "lotus", ink: "#a34252", accent: "#cd8c49", paper: "#fffaf3" },
    { name: "Mithila Fish", motif: "fish", ink: "#236c76", accent: "#cb773d", paper: "#f8fcfb" },
    { name: "Marigold Garden", motif: "flower", ink: "#ba642a", accent: "#6c793f", paper: "#fffcf1" },
    { name: "Peacock Feathers", motif: "feather", ink: "#316b65", accent: "#a98a36", paper: "#f7fbf5" },
    { name: "Crimson Tradition", motif: "diamond", ink: "#9a3341", accent: "#292b34", paper: "#fff9f4" },
    { name: "Indigo Vines", motif: "vine", ink: "#405984", accent: "#9e6984", paper: "#f9faff" },
    { name: "Sunlit Mandala", motif: "sun", ink: "#b97925", accent: "#a84435", paper: "#fffdf3" },
    { name: "Rose Courtyard", motif: "flower", ink: "#a95172", accent: "#6a825f", paper: "#fff8fa" },
    { name: "Forest Leaves", motif: "vine", ink: "#4c7151", accent: "#b77840", paper: "#f9fcf5" },
    { name: "Festive Geometry", motif: "diamond", ink: "#715187", accent: "#bc7752", paper: "#fcf9ff" },
    { name: "Clean & Simple", motif: "lotus", ink: "#645c55", accent: "#a59a8d", paper: "#ffffff", clean: true }
  ];

  const layout = { width: 210, height: 297, margin: 8, gap: 3, columns: 2, rows: 4 };

  function escapeXml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
    })[character]);
  }

  function motif(kind, ink, accent) {
    const stroke = `fill="none" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"`;
    const dot = `<circle r="2" fill="${accent}"/>`;
    const shapes = {
      lotus: `<path d="M-16 7Q-15-7 0 5Q15-7 16 7Q9 14 0 11Q-9 14-16 7ZM0 10Q-12 0 0-14Q12 0 0 10ZM-12 8Q-22 1-20-4Q-8-5-3 6M12 8Q22 1 20-4Q8-5 3 6" ${stroke}/><path d="M-11 15H11M-7 18H7" ${stroke}/>${dot}`,
      fish: `<path d="M-18 0Q-4-17 13 0Q-4 17-18 0ZM13 0L22-9V9ZM-9-6Q-4 0-9 6M-3-8L3 0L-3 8M2-6L8 0L2 6" ${stroke}/><circle cx="-12" cy="-1" r="1.8" fill="${accent}"/>`,
      flower: `<g ${stroke}>${Array.from({ length: 8 }, (_, i) => `<ellipse cx="0" cy="-9" rx="3.8" ry="7" transform="rotate(${i * 45})"/>`).join("")}</g><circle r="4" fill="${accent}"/><circle r="1.5" fill="${ink}"/>`,
      feather: `<path d="M0 18V-3M0 10Q-24-3 0-18Q24-3 0 10ZM0 5Q-15-4 0-12Q15-4 0 5ZM-5 10L0 14L5 10" ${stroke}/><ellipse cy="-4" rx="3" ry="5" fill="${accent}"/>`,
      diamond: `<path d="M0-17L20 0L0 17L-20 0ZM0-10L12 0L0 10L-12 0Z" ${stroke}/>${dot}<path d="M-25-5V5M25-5V5" stroke="${accent}" stroke-width="2"/>`,
      vine: `<path d="M-22 6Q-7-10 22 6M-12 0Q-20-16-3-9Q-3-1-12 0ZM2 0Q3-17 15-9Q13-1 2 0ZM-3 2Q-10 17 8 12Q9 4-3 2" ${stroke}/><path d="M-12 0L-10-7M2 0L10-7M-3 2L3 9" stroke="${accent}" stroke-width="1.3"/>`,
      sun: `<circle r="10" ${stroke}/><circle r="6" stroke="${accent}" fill="none"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0-13L-2-18L2-18Z" transform="rotate(${i * 30})" ${stroke}/>`).join("")}${dot}`
    };
    return shapes[kind];
  }

  function frame(border) {
    if (border.image) {
      return `<rect width="600" height="420" fill="white"/><image href="${escapeXml(border.image)}" width="600" height="420" preserveAspectRatio="none"/>`;
    }
    if (border.clean) {
      return `<rect x="5" y="5" width="590" height="410" rx="2" fill="white" stroke="${border.ink}" stroke-width="1.3"/>
        <g transform="translate(297 210) scale(8)" opacity=".065">${motif("lotus", border.ink, border.accent)}</g>`;
    }
    const ornament = motif(border.motif, border.ink, border.accent);
    const stamps = [];
    for (let x = 48; x <= 552; x += 56) {
      stamps.push(`<g transform="translate(${x} 23) scale(.75)">${ornament}</g>`);
      stamps.push(`<g transform="translate(${x} 397) rotate(180) scale(.75)">${ornament}</g>`);
    }
    for (let y = 65; y <= 355; y += 48) {
      stamps.push(`<g transform="translate(23 ${y}) rotate(-90) scale(.75)">${ornament}</g>`);
      stamps.push(`<g transform="translate(577 ${y}) rotate(90) scale(.75)">${ornament}</g>`);
    }
    return `<rect x="3" y="3" width="594" height="414" rx="2" fill="${border.paper}" stroke="${border.ink}" stroke-width="2"/>
      <rect x="8" y="8" width="584" height="404" rx="1" fill="none" stroke="${border.accent}" stroke-width="1" stroke-dasharray="2 3"/>
      <rect x="39" y="39" width="522" height="342" fill="none" stroke="${border.ink}" stroke-width="1.5"/>
      <rect x="43" y="43" width="514" height="334" fill="none" stroke="${border.accent}" stroke-width=".8"/>
      ${stamps.join("")}
      ${[[23, 23], [577, 23], [23, 397], [577, 397]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.7)">${motif("flower", border.ink, border.accent)}</g>`).join("")}`;
  }

  function text(value, x, y, size, width, options = "") {
    return `<text x="${x}" y="${y}" font-size="${size}" ${options} textLength="${width}" lengthAdjust="spacingAndGlyphs">${escapeXml(value)}</text>`;
  }

  function measuredText(value, x, y, size, maxWidth, measure, options = "") {
    const width = Math.min(maxWidth, measure(value, size));
    return text(value, x, y, size, Math.max(width, 1), width === 0 ? `${options} visibility="hidden"` : options);
  }

  function schoolLines(value, measure, maxWidth) {
    if (measure(value, 20) <= maxWidth) return [value];
    const characters = Array.from(value);
    let best = 1;
    let difference = Infinity;
    for (let i = 1; i < characters.length; i++) {
      const left = characters.slice(0, i).join("").trim();
      const right = characters.slice(i).join("").trim();
      const score = Math.max(measure(left, 20), measure(right, 20)) + (/\s/.test(characters[i - 1]) ? 0 : 40);
      if (score < difference) { best = i; difference = score; }
    }
    return [characters.slice(0, best).join("").trim(), characters.slice(best).join("").trim()];
  }

  function renderSlip(data, borderIndex, measure, id = "slip") {
    const border = borders[borderIndex];
    if (!border) throw new Error("Choose a valid border.");
    const fields = { student: data.student || "Student Name", class: data.class || "—", section: data.section || "—", subject: data.subject || "Subject", school: data.school || "School Name" };
    const safeId = String(id).replace(/[^a-zA-Z0-9_-]/g, "");
    const photo = data.photo
      ? `<defs><clipPath id="${safeId}-photo"><rect x="421" y="92" width="112" height="139" rx="5"/></clipPath></defs><image href="${escapeXml(data.photo)}" x="421" y="92" width="112" height="139" preserveAspectRatio="xMidYMid slice" clip-path="url(#${safeId}-photo)"/>`
      : `<rect x="421" y="92" width="112" height="139" rx="5" fill="#ede5db"/><circle cx="477" cy="138" r="22" fill="#c8b9a6"/><path d="M439 204V196A38 38 0 0 1 515 196V204Z" fill="#c8b9a6"/><text x="477" y="220" text-anchor="middle" font-size="10" fill="#776858">YOUR PHOTO</text>`;
    const lines = schoolLines(fields.school, measure, 321);
    const opacity = Number.isFinite(data.opacity) ? Math.max(0, Math.min(100, data.opacity)) / 100 : .3;
    const background = data.background ? `<image href="${escapeXml(data.background)}" x="44" y="44" width="512" height="332" preserveAspectRatio="xMidYMid slice" opacity="${opacity}"/>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420" viewBox="0 0 600 420" role="img" aria-label="Name slip for ${escapeXml(fields.student)}">
      ${frame(border)}
      ${background}
      <g font-family="Arial, 'Nirmala UI', sans-serif" fill="#352e2a">
        <text x="65" y="81" font-size="11" letter-spacing="2.5" fill="${border.ink}">THIS BOOK BELONGS TO</text>
        ${measuredText(fields.student, 65, 127, 28, 321, measure, 'font-weight="700"')}
        <path d="M65 142H386" stroke="${border.accent}" stroke-width="1" opacity=".5"/>
        <text x="65" y="181" font-size="16" fill="#786a61">Class</text>
        ${measuredText(fields.class, 113, 181, 21, 99, measure, 'font-weight="600"')}
        <text x="233" y="181" font-size="16" fill="#786a61">Section</text>
        ${measuredText(fields.section, 300, 181, 21, 86, measure, 'font-weight="600"')}
        <text x="65" y="224" font-size="16" fill="#786a61">Subject</text>
        ${measuredText(fields.subject, 65, 254, 23, 321, measure, 'font-weight="600"')}
        <text x="65" y="287" font-size="16" fill="#786a61">School</text>
        ${lines.map((line, index) => measuredText(line, 65, 314 + index * 24, 20, 321, measure)).join("")}
        ${photo}
        <rect x="421" y="92" width="112" height="139" rx="5" fill="none" stroke="${border.accent}" stroke-width="1.5"/>
        <rect x="62" y="345" width="476" height="32" fill="${border.paper}" opacity=".95"/>
        <path d="M65 345H535" stroke="${border.accent}" stroke-width=".7" opacity=".5"/>
        <text x="300" y="370" fill="${border.ink}" text-anchor="middle" font-weight="700"><tspan font-family="Georgia, serif" font-size="24">Mithila Stationary</tspan><tspan font-size="22">  |  9810068441</tspan></text>
      </g>
    </svg>`;
  }

  function positions(count = 8) {
    if (!Number.isInteger(count) || count < 1 || count > 8) throw new Error("Choose between 1 and 8 name slips.");
    const width = (layout.width - 2 * layout.margin - layout.gap) / layout.columns;
    const height = (layout.height - 2 * layout.margin - layout.gap * (layout.rows - 1)) / layout.rows;
    return Array.from({ length: count }, (_, index) => ({
      x: layout.margin + (index % 2) * (width + layout.gap),
      y: layout.margin + Math.floor(index / 2) * (height + layout.gap),
      width, height
    }));
  }

  function createPdf(jpeg, pixelWidth, pixelHeight) {
    if (!(jpeg instanceof Uint8Array) || jpeg.length < 4 || jpeg[0] !== 255 || jpeg[1] !== 216 || jpeg[jpeg.length - 2] !== 255 || jpeg[jpeg.length - 1] !== 217) {
      throw new Error("The PDF image could not be encoded.");
    }
    if (!Number.isInteger(pixelWidth) || !Number.isInteger(pixelHeight) || pixelWidth <= 0 || pixelHeight <= 0) {
      throw new Error("Invalid PDF image dimensions.");
    }
    const encode = value => new TextEncoder().encode(value);
    const chunks = [];
    let length = 0;
    const offsets = [0];
    const append = value => { const bytes = typeof value === "string" ? encode(value) : value; chunks.push(bytes); length += bytes.length; };
    const object = (number, value) => { offsets[number] = length; append(`${number} 0 obj\n${value}\nendobj\n`); };
    append("%PDF-1.4\n");
    object(1, "<< /Type /Catalog /Pages 2 0 R >>");
    object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    object(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.275591 841.889764] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>");
    offsets[4] = length;
    append(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    append(jpeg);
    append("\nendstream\nendobj\n");
    const commands = "q\n595.275591 0 0 841.889764 0 0 cm\n/Sheet Do\nQ\n";
    object(5, `<< /Length ${encode(commands).length} >>\nstream\n${commands}endstream`);
    const xref = length;
    append("xref\n0 6\n0000000000 65535 f \n");
    for (let i = 1; i <= 5; i++) append(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
    append(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    const result = new Uint8Array(length);
    let cursor = 0;
    for (const chunk of chunks) { result.set(chunk, cursor); cursor += chunk.length; }
    return result;
  }

  const api = { borders, layout, escapeXml, renderSlip, positions, createPdf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NameSlipCore = api;
})(typeof window !== "undefined" ? window : globalThis);
