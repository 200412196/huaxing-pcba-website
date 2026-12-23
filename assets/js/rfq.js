/* 蛋挞！ — four-step RFQ.
   On submit, the project brief and contact details are (1) emailed through
   FormSubmit to the site owner and (2) recorded in the class unified inquiry
   system under source 李英华. If the registry is unreachable directly, the
   same request may be relayed through api.cors.syrins.tech. Selected files are
   read locally for name/size only and are never uploaded. No cookies, storage
   or analytics. */
(() => {
  "use strict";

  const form = document.getElementById("rfqForm");
  if (!form) return;

  const INQUIRY_EMAIL = "3255141963@qq.com";
  const INQUIRY_SOURCE = "李英华";
  const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/" + encodeURIComponent(INQUIRY_EMAIL);
  const CLASS_INQUIRY_ENDPOINT = "https://inquiry-proxy.cpu152650311.workers.dev/inquiry";
  const CLASS_INQUIRY_RELAY = "https://api.cors.syrins.tech/?url=" + encodeURIComponent(CLASS_INQUIRY_ENDPOINT);
  const main = document.querySelector(".rfq-main");
  const progress = document.getElementById("rfqProgress");
  const progressBar = document.getElementById("rfqProgressBar");
  const successPanel = document.getElementById("rfqSuccess");
  const indicators = Array.from(document.querySelectorAll("[data-step-indicator]"));
  const panes = Array.from(form.querySelectorAll(".rfq-pane"));
  const fileInput = document.getElementById("rfqFiles");
  const fileZone = document.getElementById("fileZone");
  const fileList = document.getElementById("fileList");
  const fileCount = document.getElementById("fileCount");
  const reviewRoot = document.getElementById("rfqReview");
  const successRef = document.getElementById("rfqRef");
  const downloadBtn = document.getElementById("downloadSummary");
  const restartBtn = document.getElementById("restartRfq");
  const submitBtn = document.getElementById("rfqSubmit");
  const statusEl = document.getElementById("inq-status");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const totalSteps = 4;
  const SUCCESS_MESSAGE = "Thank you — your inquiry has been received.";

  let current = 1;
  let files = [];
  let pendingSummary = "";
  let currentReference = "";
  let sending = false;

  const field = (id) => document.getElementById(id);
  const services = () => Array.from(form.querySelectorAll('input[name="services"]:checked'));

  const scrollToMain = () => {
    if (!main) return;
    const top = main.getBoundingClientRect().top + window.scrollY - 102;
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const setSubmitStatus = (message, isError = false) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle("is-error", isError);
  };

  const setError = (element, message, errorId) => {
    element.setAttribute("aria-invalid", "true");
    const errorNode = document.getElementById(errorId);
    if (errorNode) errorNode.textContent = message;
  };

  const clearError = (element, errorId) => {
    element.removeAttribute("aria-invalid");
    const errorNode = document.getElementById(errorId);
    if (errorNode) errorNode.textContent = "";
  };

  const clearServicesError = () => {
    const group = document.getElementById("servicesFieldset");
    group.removeAttribute("aria-invalid");
    const errorNode = document.getElementById("err-services");
    if (errorNode) errorNode.textContent = "";
  };

  const focusFirst = (element) => {
    element.focus({ preventScroll: true });
    element.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  };

  const validateProject = () => {
    let firstInvalid = null;
    const checks = [
      { el: field("industry"), err: "err-industry", msg: "Choose the closest industry so the request is routed well.", test: (el) => el.value.trim() !== "" },
      { el: field("stage"), err: "err-stage", msg: "Select the stage that best describes the project.", test: (el) => el.value.trim() !== "" },
      { el: field("quantity"), err: "err-quantity", msg: "Add an estimated quantity — a rough number is fine.", test: (el) => el.value.trim() !== "" },
      { el: field("timeline"), err: "err-timeline", msg: "Choose a timeline, including “Just exploring”.", test: (el) => el.value.trim() !== "" },
    ];
    checks.forEach(({ el, err, msg, test }) => {
      if (!test(el)) {
        setError(el, msg, err);
        if (!firstInvalid) firstInvalid = el;
      } else {
        clearError(el, err);
      }
    });

    const servicesFieldset = document.getElementById("servicesFieldset");
    if (!services().length) {
      servicesFieldset.setAttribute("aria-invalid", "true");
      document.getElementById("err-services").textContent = "Choose at least one service — or pick “Not sure yet”.";
      if (!firstInvalid) firstInvalid = form.querySelector('input[name="services"]');
    } else {
      clearServicesError();
    }

    if (firstInvalid) {
      focusFirst(firstInvalid);
      return false;
    }
    return true;
  };

  const validateContact = () => {
    let firstInvalid = null;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const checks = [
      { el: field("fullName"), err: "err-fullName", msg: "Add your name so we know who prepared the request.", test: (el) => el.value.trim().length >= 2 },
      { el: field("workEmail"), err: "err-workEmail", msg: "Enter a valid email address, e.g. name@company.com.", test: (el) => emailPattern.test(el.value.trim()) },
      { el: field("company"), err: "err-company", msg: "Add your company or project name.", test: (el) => el.value.trim().length >= 2 },
      { el: field("consent"), err: "err-consent", msg: "Please agree that your details and project brief may be sent by email so we can respond.", test: (el) => el.checked },
    ];
    checks.forEach(({ el, err, msg, test }) => {
      if (!test(el)) {
        setError(el, msg, err);
        if (!firstInvalid) firstInvalid = el;
      } else {
        clearError(el, err);
      }
    });
    if (firstInvalid) {
      focusFirst(firstInvalid);
      return false;
    }
    return true;
  };

  const validateStep = (step) => {
    if (step === 1) return validateProject();
    if (step === 3) return validateContact();
    return true;
  };

  const goToStep = (step, { moveFocus = true, scroll = true } = {}) => {
    current = Math.min(totalSteps, Math.max(1, step));
    panes.forEach((pane) => {
      pane.hidden = Number(pane.dataset.step) !== current;
    });
    indicators.forEach((item) => {
      const n = Number(item.dataset.stepIndicator);
      item.classList.toggle("is-active", n === current);
      item.classList.toggle("is-complete", n < current);
      if (n === current) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
    if (progressBar) {
      progressBar.style.width = `${(current / totalSteps) * 100}%`;
      progressBar.setAttribute("aria-valuenow", String(current));
    }
    if (current === 4) renderReview();
    if (scroll) scrollToMain();
    if (moveFocus) {
      const heading = form.querySelector(`.rfq-pane[data-step="${current}"] h2`);
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        window.setTimeout(() => heading.focus({ preventScroll: true }), reduceMotion ? 0 : 180);
      }
    }
  };

  /* Clear an error as soon as the visitor corrects a field. */
  [field("industry"), field("stage"), field("quantity"), field("timeline")].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => clearError(el, `err-${el.id}`));
    el.addEventListener("change", () => {
      if (el.tagName === "SELECT") clearError(el, `err-${el.id}`);
    });
  });
  form.querySelectorAll('input[name="services"]').forEach((input) => input.addEventListener("change", clearServicesError));
  [field("fullName"), field("workEmail"), field("company"), field("consent")].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => clearError(el, `err-${el.id}`));
    el.addEventListener("change", () => clearError(el, `err-${el.id}`));
  });

  form.querySelectorAll("[data-next]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!validateStep(current)) return;
      goToStep(current + 1);
    });
  });

  form.querySelectorAll("[data-back]").forEach((button) => {
    button.addEventListener("click", () => goToStep(current - 1));
  });

  reviewRoot.addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-step]");
    if (!edit) return;
    const step = Number(edit.dataset.editStep);
    goToStep(step, { moveFocus: false });
    const first = step === 1 ? field("industry") : step === 2 ? fileZone : field("fullName");
    window.setTimeout(() => first.focus({ preventScroll: true }), reduceMotion ? 0 : 180);
  });

  /* File handling: read names and sizes locally. File contents are never sent. */
  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const renderFiles = () => {
    fileList.replaceChildren();
    files.forEach((file, index) => {
      const item = document.createElement("li");
      item.className = "file-item";

      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "icon");
      icon.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#i-file");
      icon.appendChild(use);

      const name = document.createElement("span");
      name.className = "file-name";
      name.textContent = file.name;
      const size = document.createElement("span");
      size.className = "file-size";
      size.textContent = formatBytes(file.size);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "file-remove";
      remove.setAttribute("aria-label", `Remove ${file.name}`);
      remove.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg>';
      remove.addEventListener("click", () => {
        files.splice(index, 1);
        renderFiles();
        fileZone.focus();
      });
      item.append(icon, name, size, remove);
      fileList.appendChild(item);
    });
    if (fileCount) {
      fileCount.textContent = files.length ? `${files.length} file${files.length === 1 ? "" : "s"} listed — not uploaded` : "No files added yet";
    }
  };

  const addFiles = (incoming) => {
    const list = Array.from(incoming || []);
    list.forEach((file) => {
      const duplicate = files.some((item) => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified);
      if (!duplicate) files.push(file);
    });
    if (fileInput) fileInput.value = "";
    renderFiles();
  };

  if (fileZone && fileInput) {
    fileZone.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => addFiles(fileInput.files));
    ["dragenter", "dragover"].forEach((type) => {
      fileZone.addEventListener(type, (event) => {
        event.preventDefault();
        fileZone.classList.add("is-dragover");
      });
    });
    ["dragleave", "dragend"].forEach((type) => {
      fileZone.addEventListener(type, (event) => {
        event.preventDefault();
        fileZone.classList.remove("is-dragover");
      });
    });
    fileZone.addEventListener("drop", (event) => {
      event.preventDefault();
      fileZone.classList.remove("is-dragover");
      addFiles(event.dataTransfer ? event.dataTransfer.files : []);
    });
  }

  /* Review builder — uses textContent for anything the visitor typed. */
  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  const selectedText = (id) => {
    const el = field(id);
    return el && el.selectedOptions && el.selectedOptions.length ? el.selectedOptions[0].textContent.trim() : "—";
  };

  const addReviewBlock = ({ title, step, rows, wide = false, filesBlock = false, emptyText = "", notes = "" }) => {
    const block = node("section", `review-block${wide ? " review-block--wide" : ""}`);
    const head = node("div", "review-block-head");
    head.appendChild(node("h3", "", title));
    const edit = node("button", "review-edit", "Edit");
    edit.type = "button";
    edit.dataset.editStep = String(step);
    edit.setAttribute("aria-label", `Edit ${title.toLowerCase()}`);
    head.appendChild(edit);
    block.appendChild(head);

    if (rows && rows.length) {
      const dl = node("dl", "review-rows");
      rows.forEach(([label, value]) => {
        const row = node("div", "review-row");
        row.appendChild(node("dt", "", label));
        row.appendChild(node("dd", "", value || "—"));
        dl.appendChild(row);
      });
      block.appendChild(dl);
    }

    if (filesBlock) {
      if (files.length) {
        const list = node("div", "review-files");
        files.forEach((file) => {
          const row = node("div", "review-file");
          row.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-file"></use></svg>';
          row.appendChild(document.createTextNode(`${file.name} · ${formatBytes(file.size)}`));
          list.appendChild(row);
        });
        block.appendChild(list);
      } else {
        block.appendChild(node("p", "review-empty", emptyText || "No files attached."));
      }
      if (notes && notes.trim()) {
        const extra = node("dl", "review-rows review-notes");
        const row = node("div", "review-row");
        row.appendChild(node("dt", "", "Additional notes"));
        row.appendChild(node("dd", "", notes.trim()));
        extra.appendChild(row);
        block.appendChild(extra);
      }
    }
    reviewRoot.appendChild(block);
  };

  const getPayload = () => {
    const file = (id) => field(id) ? field(id).value.trim() : "";
    return {
      industryValue: file("industry"),
      industry: selectedText("industry"),
      stage: selectedText("stage"),
      quantity: file("quantity"),
      timeline: selectedText("timeline"),
      services: services().map((input) => input.value),
      notes: file("notes"),
      fullName: file("fullName"),
      workEmail: file("workEmail"),
      company: file("company"),
      country: file("country"),
      files: files.map((f) => ({ name: f.name, size: formatBytes(f.size) })),
    };
  };

  const renderReview = () => {
    const data = getPayload();
    reviewRoot.replaceChildren();
    addReviewBlock({
      title: "01 / Project",
      step: 1,
      rows: [
        ["Industry", data.industry],
        ["Project stage", data.stage],
        ["Estimated quantity", data.quantity],
        ["Timeline", data.timeline],
        ["Services needed", data.services.join(", ")],
      ],
    });
    addReviewBlock({
      title: "02 / Files & notes",
      step: 2,
      wide: true,
      filesBlock: true,
      emptyText: "No files selected. You can still send the inquiry — our team can request files later.",
      notes: data.notes,
    });
    addReviewBlock({
      title: "03 / Contact",
      step: 3,
      rows: [
        ["Name", data.fullName],
        ["Work email", data.workEmail],
        ["Company / project", data.company],
        ["Country / region", data.country || "Not provided"],
        ["Inquiry delivery consent", field("consent") && field("consent").checked ? "Agreed — inquiry may be emailed and recorded in the class registry" : "Not confirmed"],
      ],
    });
  };

  const buildSummary = (payload, reference) => {
    const lines = [
      "蛋挞！ — WEBSITE INQUIRY COPY",
      "====================================",
      `Reference: ${reference}`,
      `Generated: ${new Date().toLocaleString()}`,
      "",
      "This is a copy of the inquiry sent through https://200412196.github.io/huaxing-pcba-website/rfq.html.",
      "Delivery: email via FormSubmit to the team, plus a record in the class unified inquiry system.",
      "Selected files were listed on the visitor's device and were NOT uploaded.",
      "",
      "PROJECT",
      `Industry: ${payload.industry}`,
      `Project stage: ${payload.stage}`,
      `Estimated quantity: ${payload.quantity}`,
      `Timeline: ${payload.timeline}`,
      `Services needed: ${payload.services.join(", ")}`,
      "",
      "FILES (names and sizes only — not uploaded)",
    ];
    if (payload.files.length) payload.files.forEach((file) => lines.push(`- ${file.name} (${file.size})`));
    else lines.push("- No files selected.");
    lines.push("", `Additional notes: ${payload.notes || "—"}`, "", "CONTACT", `Name: ${payload.fullName}`, `Work email: ${payload.workEmail}`, `Company / project: ${payload.company}`, `Country / region: ${payload.country || "—"}`, "", "CONSENT", "Visitor agreed that their contact details and project brief may be sent by email and recorded in the class unified inquiry system so the team can respond.", "", "END OF INQUIRY COPY");
    return lines.join("\n");
  };

  const buildInquiryMessage = (payload, reference) => {
    const lines = [
      "NEW WEBSITE INQUIRY",
      `Reference: ${reference}`,
      "",
      "PROJECT",
      `Industry: ${payload.industry}`,
      `Project stage: ${payload.stage}`,
      `Estimated quantity: ${payload.quantity}`,
      `Timeline: ${payload.timeline}`,
      `Services needed: ${payload.services.join(", ")}`,
      "",
      "FILES (names and sizes only — files were not uploaded)",
    ];
    if (payload.files.length) payload.files.forEach((file) => lines.push(`- ${file.name} (${file.size})`));
    else lines.push("- No files selected.");
    lines.push(
      "",
      `Additional notes: ${payload.notes || "—"}`,
      "",
      "CONTACT",
      `Name: ${payload.fullName}`,
      `Work email: ${payload.workEmail}`,
      `Company / project: ${payload.company}`,
      `Country / region: ${payload.country || "Not provided"}`,
      "",
      `Submitted from: ${window.location.hostname}${window.location.pathname}`
    );
    return lines.join("\n");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (current !== totalSteps) {
      if (validateStep(current)) goToStep(current + 1);
      return;
    }
    if (sending) return;

    /* Quietly ignore automated submissions that fill the hidden honeypot. */
    const honey = field("_honey");
    if (honey && honey.value.trim()) return;

    const payload = getPayload();
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const reference = `DT-INQ-${stamp}-${suffix}`;
    const inquiryMessage = buildInquiryMessage(payload, reference);
    const emailPayload = {
      name: payload.fullName,
      email: payload.workEmail,
      company: payload.company,
      country: payload.country || "Not provided",
      reference,
      message: inquiryMessage,
      _replyto: payload.workEmail,
      _subject: `Website inquiry — ${payload.fullName}${payload.company ? " · " + payload.company : ""}`,
      _template: "table",
    };
    const classPayload = {
      source: INQUIRY_SOURCE,
      name: payload.fullName,
      email: payload.workEmail,
      company: payload.company,
      message: inquiryMessage,
      site_url: window.location.origin,
      page: window.location.pathname,
      _honey: honey ? honey.value : "",
    };
    const emailFormBody = new URLSearchParams();
    Object.keys(emailPayload).forEach((key) => emailFormBody.append(key, String(emailPayload[key])));

    sending = true;
    if (submitBtn) submitBtn.disabled = true;
    form.setAttribute("aria-busy", "true");
    setSubmitStatus("Sending your inquiry…");

    let emailResult = null;
    let classResult = null;
    try {
      const emailRequest = fetch(FORMSUBMIT_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: emailFormBody,
      }).then(async (response) => {
        let result = null;
        try { result = await response.json(); } catch { result = null; }
        return {
          ok: response.ok && result && String(result.success).toLowerCase() === "true",
          status: response.status,
          message: result && result.message ? String(result.message) : "",
          networkError: false,
        };
      }).catch((error) => ({ ok: false, status: 0, message: error.message || "", networkError: true }));

      const postClass = async (endpoint, timeoutMs) => {
        try {
          const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(classPayload),
            signal: AbortSignal.timeout(timeoutMs),
          });
          let result = null;
          try { result = await response.json(); } catch { result = null; }
          return {
            ok: response.ok && result && (result.success === true || String(result.success).toLowerCase() === "true"),
            status: response.status,
            message: result && result.message ? String(result.message) : "",
            networkError: false,
          };
        } catch (error) {
          return { ok: false, status: 0, message: error.message || "", networkError: true };
        }
      };

      const classRequest = postClass(CLASS_INQUIRY_ENDPOINT, 8000).then(async (directResult) => {
        if (directResult.ok || !directResult.networkError) return { ...directResult, transport: "direct" };
        /* Direct workers.dev access can be blocked in some networks. Deliver
           the identical registry payload through the disclosed CORS relay. */
        const relayResult = await postClass(CLASS_INQUIRY_RELAY, 20000);
        return { ...relayResult, transport: "relay" };
      });

      [emailResult, classResult] = await Promise.all([emailRequest, classRequest]);

      if (!classResult.ok) {
        const failure = new Error(classResult.message || `The inquiry registry returned HTTP ${classResult.status}.`);
        failure.delivery = "registry";
        throw failure;
      }
      if (!emailResult.ok) {
        const failure = new Error(emailResult.message || `The email service returned HTTP ${emailResult.status}.`);
        failure.delivery = /activat/i.test(emailResult.message || "") ? "email-activation" : "email";
        throw failure;
      }

      currentReference = reference;
      pendingSummary = buildSummary(payload, currentReference);
      if (statusEl) statusEl.classList.remove("is-error");
      setSubmitStatus(SUCCESS_MESSAGE);
      form.hidden = true;
      if (progress) progress.hidden = true;
      successRef.textContent = currentReference;
      successPanel.hidden = false;
      if (main) main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
      scrollToMain();
    } catch (error) {
      let errorMessage = "We couldn't send your inquiry right now. Please check your connection and try again.";
      if (error.delivery === "email-activation") {
        errorMessage = "This form is awaiting its one-time email activation. Please try again once the site owner has activated it.";
      } else if (error.delivery === "registry") {
        errorMessage = emailResult && emailResult.ok
          ? "Your email was sent, but the class inquiry registry could not be reached. Please try again or contact us directly."
          : "We couldn't deliver your inquiry because the inquiry registry could not be reached. Please check your connection and try again.";
      } else if (error.delivery === "email" && classResult && classResult.ok) {
        errorMessage = "Your inquiry was recorded, but the email copy could not be sent. Please contact us directly so we can respond.";
      }
      setSubmitStatus(errorMessage, true);
    } finally {
      sending = false;
      if (submitBtn) submitBtn.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });

  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      if (!pendingSummary) return;
      const blob = new Blob([pendingSummary], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `DANTA_inquiry_${currentReference || "copy"}.txt`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      form.reset();
      files = [];
      pendingSummary = "";
      currentReference = "";
      setSubmitStatus("");
      renderFiles();
      successPanel.hidden = true;
      form.hidden = false;
      if (progress) progress.hidden = false;
      ["industry", "stage", "quantity", "timeline", "fullName", "workEmail", "company", "consent"].forEach((id) => {
        const el = field(id);
        if (el) {
          el.removeAttribute("aria-invalid");
          const err = document.getElementById(`err-${id}`);
          if (err) err.textContent = "";
        }
      });
      clearServicesError();
      current = 1;
      goToStep(1, { moveFocus: true });
    });
  }

  /* Pre-select an industry from links such as rfq.html?industry=iot-telecom */
  const params = new URLSearchParams(window.location.search);
  const industryFromLink = params.get("industry");
  if (industryFromLink && ["industrial-control", "iot-telecom", "consumer-audio"].includes(industryFromLink)) {
    field("industry").value = industryFromLink;
  }

  renderFiles();
  goToStep(1, { moveFocus: false, scroll: false });
})();
