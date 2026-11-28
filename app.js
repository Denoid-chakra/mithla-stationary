(() => {
  "use strict";
  const core = window.NameSlipCore;
  const form = document.getElementById("details-form");
  const sheet = document.getElementById("sheet");
  const status = document.getElementById("status");
  const download = document.getElementById("download");
  const print = document.getElementById("print");
  const photoInput = document.getElementById("photo");
  const thumbnail = document.getElementById("photo-thumbnail");
  const removePhoto = document.getElementById("remove-photo");
  const remember = document.getElementById("remember");
  const backgroundInput = document.getElementById("background");
  const opacityInput = document.getElementById("opacity");
  const opacityValue = document.getElementById("opacity-value");
  const countInput = document.getElementById("slip-count");
  const artwork = window.MithilaArtwork;
  artwork.borders.forEach((image, index) => { core.borders[index].image = image; });
  const storageKey = "mithila-stationary-profile-v1";
  const measureContext = document.createElement("canvas").getContext("2d");
  let selectedBorder = 0;
  let photo = "";
  let photoRequest = 0;
  let loadingPhoto = false;
  let customBackground = "";
  let backgroundRequest = 0;
  let loadingBackground = false;
  let exporting = false;
  let saveTimer;

  function announce(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("error", isError);
  }

  function measure(value, size) {
    measureContext.font = `600 ${size}px Arial, "Nirmala UI", sans-serif`;
    return measureContext.measureText(value).width;
  }

  function details() {
    return {
      ...Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()])),
      photo,
      background: customBackground || artwork.background,
      opacity: Number(opacityInput.value),
      count: Number(countInput.value)
    };
  }

  function updateBusy() {
    download.disabled = print.disabled = loadingPhoto || loadingBackground || exporting;
  }

  function updateThumbnail() {
    if (photo) {
      const image = new Image();
      image.src = photo;
      thumbnail.replaceChildren(image);
    } else thumbnail.textContent = "+";
    removePhoto.hidden = !photo;
  }

  function saveProfile() {
    clearTimeout(saveTimer);
    try {
      if (remember.checked) {
        const data = details();
        delete data.subject;
        delete data.background;
        localStorage.setItem(storageKey, JSON.stringify({ ...data, customBackground, border: selectedBorder }));
      } else localStorage.removeItem(storageKey);
      return true;
    } catch (error) {
      console.error("Profile storage failed:", error);
      announce("Your browser could not save these details. You can still download this sheet, but may need to fill them again.", true);
      return false;
    }
  }

  function restoreProfile() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return;
      const profile = JSON.parse(saved);
      if (!profile || typeof profile !== "object") throw new Error("The saved profile is invalid.");
      for (const key of ["student", "class", "section", "school"]) {
        if (typeof profile[key] === "string") {
          const input = document.getElementById(key);
          input.value = profile[key].slice(0, input.maxLength);
        }
      }
      if (typeof profile.photo === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(profile.photo)) photo = profile.photo;
      if (typeof profile.customBackground === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(profile.customBackground)) customBackground = profile.customBackground;
      if (Number.isFinite(profile.opacity)) opacityInput.value = Math.max(0, Math.min(100, profile.opacity));
      opacityValue.value = `${opacityInput.value}%`;
      if (Number.isInteger(profile.border) && core.borders[profile.border]) selectedBorder = profile.border;
      if (Number.isInteger(profile.count) && profile.count >= 1 && profile.count <= 8) countInput.value = String(profile.count);
      updateThumbnail();
      announce("Saved details restored. Choose the subject for this sheet.");
    } catch (error) {
      console.error("Profile restoration failed:", error);
      announce("Saved details could not be restored. Please fill the form again.", true);
    }
  }

  function render() {
    const data = details();
    sheet.innerHTML = core.positions(data.count).map((_, index) => `<div class="slip">${core.renderSlip(data, selectedBorder, measure, `preview-${index}`)}</div>`).join("");
    const label = `${data.count} ${data.count === 1 ? "slip" : "slips"}`;
    sheet.setAttribute("aria-label", `A4 sheet with ${label}, starting from the top`);
    document.getElementById("preview-title").textContent = `One sheet. ${data.count} little ${data.count === 1 ? "artwork" : "artworks"}.`;
    document.getElementById("slip-summary").textContent = `${label} · top rows first`;
    document.getElementById("selected-border").textContent = core.borders[selectedBorder].name;
  }

  restoreProfile();
  countInput.addEventListener("change", () => {
    render();
    saveProfile();
  });
  const options = document.getElementById("border-options");
  core.borders.forEach((border, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "border-option";
    button.setAttribute("aria-pressed", String(index === selectedBorder));
    button.setAttribute("aria-label", border.name);
    button.innerHTML = core.renderSlip({ student: "Your name" }, index, measure, `option-${index}`) + `<span>${border.name}</span>`;
    button.querySelector("svg").setAttribute("aria-hidden", "true");
    button.addEventListener("click", () => {
      selectedBorder = index;
      [...options.children].forEach((child, i) => child.setAttribute("aria-pressed", String(i === index)));
      render();
      saveProfile();
    });
    options.append(button);
  });

  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("input", event => {
    if (event.target !== photoInput && event.target !== remember) {
      document.getElementById("student").setCustomValidity("");
      render();
      announce("");
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveProfile, 300);
    }
  });

  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("This image could not be opened. Please choose a different JPG, PNG or WebP."));
      image.src = source;
    });
  }

  async function prepareUploadedImage(file, width, height) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Please choose a JPG, PNG or WebP image.");
    if (file.size > 12 * 1024 * 1024) throw new Error("This image is too large. Please choose one smaller than 12 MB.");
    const source = URL.createObjectURL(file);
    try {
      const image = await loadImage(source);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      context.fillStyle = "white";
      context.fillRect(0, 0, width, height);
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      context.drawImage(image, (width - image.naturalWidth * scale) / 2, (height - image.naturalHeight * scale) / 2, image.naturalWidth * scale, image.naturalHeight * scale);
      return canvas.toDataURL("image/jpeg", .94);
    } finally {
      URL.revokeObjectURL(source);
    }
  }

  photoInput.addEventListener("change", async () => {
    const file = photoInput.files[0];
    if (!file) return;
    const request = ++photoRequest;
    loadingPhoto = true;
    updateBusy();
    announce("Preparing your photo…");
    try {
      const prepared = await prepareUploadedImage(file, 448, 556);
      if (request !== photoRequest) return;
      photo = prepared;
      updateThumbnail();
      render();
      announce("Photo added. The preview is ready.");
      saveProfile();
    } catch (error) {
      if (request === photoRequest) {
        console.error("Photo preparation failed:", error);
        announce(error.message || "The photo could not be prepared. Please try another image.", true);
      }
    } finally {
      if (request === photoRequest) {
        loadingPhoto = false;
        updateBusy();
        photoInput.value = "";
      }
    }
  });

  removePhoto.addEventListener("click", () => {
    photoRequest++;
    loadingPhoto = false;
    photo = "";
    photoInput.value = "";
    updateThumbnail();
    updateBusy();
    render();
    announce("Photo removed.");
    saveProfile();
  });

  backgroundInput.addEventListener("change", async () => {
    const file = backgroundInput.files[0];
    if (!file) return;
    const request = ++backgroundRequest;
    loadingBackground = true;
    updateBusy();
    announce("Preparing your background…");
    try {
      const prepared = await prepareUploadedImage(file, 900, 630);
      if (request !== backgroundRequest) return;
      customBackground = prepared;
      render();
      announce("Background updated.");
      saveProfile();
    } catch (error) {
      if (request === backgroundRequest) {
        console.error("Background preparation failed:", error);
        announce(error.message || "The background could not be prepared. Please try another image.", true);
      }
    } finally {
      if (request === backgroundRequest) {
        loadingBackground = false;
        backgroundInput.value = "";
        updateBusy();
      }
    }
  });

  opacityInput.addEventListener("input", () => {
    opacityValue.value = `${opacityInput.value}%`;
    render();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveProfile, 300);
  });

  document.getElementById("reset-background").addEventListener("click", () => {
    backgroundRequest++;
    loadingBackground = false;
    customBackground = "";
    backgroundInput.value = "";
    opacityInput.value = "30";
    opacityValue.value = "30%";
    updateBusy();
    render();
    announce("Default ChatGPT background restored at 30% opacity.");
    saveProfile();
  });

  remember.addEventListener("change", () => {
    announce(remember.checked ? "Details will be remembered on this device." : "Saved details removed. This sheet is now temporary.");
    saveProfile();
  });

  document.getElementById("clear-saved").addEventListener("click", () => {
    remember.checked = false;
    if (saveProfile()) announce("Saved details cleared. The current preview is unchanged; reload for a fresh form.");
  });
  window.addEventListener("pagehide", saveProfile);

  function validate() {
    const student = document.getElementById("student");
    student.setCustomValidity(student.value.trim() ? "" : "Please enter the student's name.");
    if (!form.reportValidity()) return false;
    if (loadingPhoto || loadingBackground) { announce("Please wait for your images to finish loading.", true); return false; }
    return true;
  }

  download.addEventListener("click", async () => {
    if (!validate()) return;
    const data = details();
    const border = selectedBorder;
    saveProfile();
    exporting = true;
    updateBusy();
    announce("Creating your A4 PDF…");
    let svgUrl;
    try {
      if (document.fonts) await document.fonts.ready;
      const svg = core.renderSlip(data, border, measure, "export");
      svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
      const image = await loadImage(svgUrl);
      const canvas = document.createElement("canvas");
      canvas.width = 2480;
      canvas.height = 3508;
      const context = canvas.getContext("2d");
      context.fillStyle = "white";
      context.fillRect(0, 0, canvas.width, canvas.height);
      for (const position of core.positions(data.count)) {
        const x = position.x * canvas.width / 210;
        const y = position.y * canvas.height / 297;
        const width = position.width * canvas.width / 210;
        const height = position.height * canvas.height / 297;
        const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
        context.drawImage(image, x + (width - image.naturalWidth * scale) / 2, y + (height - image.naturalHeight * scale) / 2, image.naturalWidth * scale, image.naturalHeight * scale);
      }
      const jpeg = await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("The PDF image could not be created.")), "image/jpeg", .96));
      const pdf = core.createPdf(new Uint8Array(await jpeg.arrayBuffer()), canvas.width, canvas.height);
      const url = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      const filename = data.student.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "").replace(/\s+/g, "-").slice(0, 65) || "student";
      link.download = `${filename}-mithila-name-slips-A4.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      // Keep the URL available while mobile browsers hand the download to their PDF viewer.
      setTimeout(() => URL.revokeObjectURL(url), 120000);
      announce("Your PDF is ready. Check Downloads, or save it from your browser's PDF viewer.");
    } catch (error) {
      console.error("PDF creation failed:", error);
      announce(error.message || "The PDF could not be created. Please try again.", true);
    } finally {
      if (svgUrl) URL.revokeObjectURL(svgUrl);
      exporting = false;
      updateBusy();
    }
  });

  print.addEventListener("click", () => {
    if (validate()) {
      render();
      window.print();
    }
  });
  render();
})();
