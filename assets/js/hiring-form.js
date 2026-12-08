(function () {
  var form = document.getElementById("apply-form");
  if (!form) return;

  // GoHighLevel hiring-form endpoint. Leave blank until the Hiring pipeline
  // form exists. Submissions must be tagged hiring-ops-analyst and kept out
  // of sales and nurture workflows.
  var HIRING_ENDPOINT = "";

  var limits = {
    track_record: 150,
    ai_tools: 100,
    social_experience: 100,
    why_role: 100,
  };

  var resumeTypes = ["pdf", "doc", "docx"];
  var exampleTypes = ["pdf", "docx", "xlsx", "png", "jpg", "jpeg"];
  var maxBytes = 10 * 1024 * 1024;

  var resumeInput = form.querySelector("#resume");
  var examplesInput = form.querySelector("#work-examples");
  var status = document.getElementById("apply-status");
  var submitBtn = form.querySelector(".apply-submit");

  Object.keys(limits).forEach(function (name) {
    var field = form.elements[name];
    if (!field) return;
    field.addEventListener("input", function () {
      updateCount(field, limits[name]);
    });
    updateCount(field, limits[name]);
  });

  resumeInput.addEventListener("change", function () {
    var error = validateFiles(
      resumeInput.files,
      resumeTypes,
      1,
      true,
      "Upload your resume as a PDF, DOC, or DOCX.",
    );
    setFieldError(resumeInput, error);
    renderFileNote(resumeInput, "resume-note");
  });

  examplesInput.addEventListener("change", function () {
    var error = validateFiles(
      examplesInput.files,
      exampleTypes,
      3,
      false,
      "Examples must be a PDF, DOCX, XLSX, PNG, or JPG.",
    );
    setFieldError(examplesInput, error);
    renderFileNote(examplesInput, "examples-note");
  });

  var applyBar = document.querySelector(".job-apply-bar");
  var applyBlock = document.getElementById("apply");
  if (applyBar && applyBlock && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          applyBar.hidden = entry.isIntersecting;
        });
      },
      { threshold: 0.2 },
    );
    observer.observe(applyBlock);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearErrors();

    if (form.pt_hp && form.pt_hp.value) {
      showSuccess();
      return;
    }

    var errors = validate();
    if (errors.length) {
      showBanner("Check the highlighted questions and try again.");
      var first = form.querySelector(".is-invalid, .apply-section.is-invalid");
      if (first && first.focus) first.focus();
      return;
    }

    if (!HIRING_ENDPOINT) {
      showBanner(
        'This form is not connected to our hiring inbox yet. Email <a href="mailto:hello@professortown.com">hello@professortown.com</a> with your resume and answers, and we will treat that email as your application.',
      );
      return;
    }

    var data = new FormData(form);
    data.delete("pt_hp");
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    fetch(HIRING_ENDPOINT, {
      method: "POST",
      body: data,
    })
      .then(function (response) {
        if (!response.ok) throw new Error("Request failed");
        showSuccess();
      })
      .catch(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit application";
        showBanner(
          'We could not send your application. Please try again, or email <a href="mailto:hello@professortown.com">hello@professortown.com</a>.',
        );
      });
  });

  function validate() {
    var errors = [];

    requireText("full_name", "Enter your full name.");
    requireEmail();
    requireText("city_province", "Enter your city and province.");
    optionalUrl("linkedin", "Enter a full link, including https://.");
    requireChoice("hours_per_week", "Choose how many hours you can commit.");
    requireText(
      "availability",
      "Tell us which days and times you are usually available.",
    );
    requireRadio("pay_range_ok", "Tell us whether the pay range works for you.");
    requireText("start_date", "Enter the earliest date you can start.");
    requireWords("track_record", 150, "Tell us about a time you kept work on track.");
    requireWords("ai_tools", 100, "Tell us which AI tools you have used.");
    requireWords(
      "social_experience",
      100,
      "Tell us about social media experience, or how you would learn.",
    );
    requireWords("why_role", 100, "Tell us why this role interests you.");
    requireRadio(
      "enrolled_with_haaris",
      "Tell us whether you are enrolled in a course taught by Haaris Mian.",
    );

    if (!form.consent.checked) {
      setFieldError(form.consent, "Confirm that we may store your application and contact you about this role.");
      errors.push("consent");
    }

    var resumeError = validateFiles(
      resumeInput.files,
      resumeTypes,
      1,
      true,
      "Upload your resume as a PDF, DOC, or DOCX.",
    );
    if (resumeError) {
      setFieldError(resumeInput, resumeError);
      errors.push("resume");
    }

    var examplesError = validateFiles(
      examplesInput.files,
      exampleTypes,
      3,
      false,
      "Examples must be a PDF, DOCX, XLSX, PNG, or JPG.",
    );
    if (examplesError) {
      setFieldError(examplesInput, examplesError);
      errors.push("examples");
    }

    optionalUrl("examples_link", "Enter a full link, including https://.");

    if (form.phone.value.trim() && !/^[\d\s()+\-.]{7,}$/.test(form.phone.value.trim())) {
      setFieldError(form.phone, "Enter a phone number we can use, or leave this blank.");
      errors.push("phone");
    }

    return form.querySelectorAll(".apply-error:not([hidden])").length
      ? ["invalid"]
      : errors;

    function requireText(name, message) {
      var field = form.elements[name];
      if (!field.value.trim()) {
        setFieldError(field, message);
        errors.push(name);
      }
    }

    function requireEmail() {
      var value = form.email.value.trim();
      if (!value) {
        setFieldError(form.email, "Enter your email address.");
        errors.push("email");
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setFieldError(form.email, "Enter an email address like name@example.com.");
        errors.push("email");
      }
    }

    function requireChoice(name, message) {
      var field = form.elements[name];
      if (!field.value) {
        setFieldError(field, message);
        errors.push(name);
      }
    }

    function requireRadio(name, message) {
      var selected = form.querySelector('input[name="' + name + '"]:checked');
      var group = form.querySelector('[data-radio="' + name + '"]');
      if (!selected && group) {
        var slot = document.getElementById(name + "-error");
        if (slot) {
          slot.hidden = false;
          slot.textContent = message;
        }
        group.classList.add("is-invalid");
        errors.push(name);
      }
    }

    function requireWords(name, max, emptyMessage) {
      var field = form.elements[name];
      var count = wordCount(field.value);
      if (!count) {
        setFieldError(field, emptyMessage);
        errors.push(name);
      } else if (count > max) {
        setFieldError(
          field,
          "Keep this to " + max + " words. It is " + count + " now.",
        );
        errors.push(name);
      }
    }

    function optionalUrl(name, message) {
      var field = form.elements[name];
      var value = field.value.trim();
      if (!value) return;
      if (!/^https?:\/\/\S+\.\S+/.test(value)) {
        setFieldError(field, message);
        errors.push(name);
      }
    }
  }

  function validateFiles(fileList, allowed, maxCount, required, typeMessage) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) {
      return required ? typeMessage : "";
    }
    if (files.length > maxCount) {
      return "Upload no more than " + maxCount + (maxCount === 1 ? " file." : " files.");
    }
    for (var i = 0; i < files.length; i++) {
      var file = files[i];
      if (allowed.indexOf(extension(file.name)) === -1) {
        return typeMessage;
      }
      if (file.size > maxBytes) {
        return file.name + " is over 10 MB. Send a smaller file.";
      }
      if (!file.size) {
        return file.name + " is empty.";
      }
    }
    return "";
  }

  function extension(name) {
    var parts = String(name || "").toLowerCase().split(".");
    return parts.length > 1 ? parts.pop() : "";
  }

  function wordCount(value) {
    var trimmed = value.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function updateCount(field, max) {
    var count = wordCount(field.value);
    var node = document.getElementById(field.name + "-count");
    if (!node) return;
    node.textContent = count + " / " + max + " words";
    node.classList.toggle("is-over", count > max);
  }

  function renderFileNote(input, noteId) {
    var note = document.getElementById(noteId);
    if (!note) return;
    var files = Array.prototype.slice.call(input.files || []);
    if (!files.length) {
      note.textContent = "";
      return;
    }
    note.textContent = files
      .map(function (file) {
        return file.name + " (" + formatSize(file.size) + ")";
      })
      .join(", ");
  }

  function formatSize(bytes) {
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function setFieldError(field, message) {
    var slot = document.getElementById(field.id + "-error");
    if (!message) {
      field.classList.remove("is-invalid");
      field.removeAttribute("aria-invalid");
      if (slot) {
        slot.hidden = true;
        slot.textContent = "";
      }
      return;
    }
    field.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");
    if (slot) {
      slot.hidden = false;
      slot.textContent = message;
    }
  }

  function clearErrors() {
    form.querySelectorAll(".apply-error").forEach(function (node) {
      node.hidden = true;
      node.textContent = "";
    });
    form.querySelectorAll(".is-invalid").forEach(function (node) {
      node.classList.remove("is-invalid");
      node.removeAttribute("aria-invalid");
    });
    if (status) {
      status.hidden = true;
      status.innerHTML = "";
    }
  }

  function showBanner(message) {
    if (!status) return;
    status.hidden = false;
    status.innerHTML = '<div class="apply-form-error"><p>' + message + "</p></div>";
    status.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function showSuccess() {
    form.hidden = true;
    if (!status) return;
    status.hidden = false;
    status.innerHTML =
      '<div class="apply-success" role="status">' +
      "<p>Thanks for applying. We review applications on a rolling basis and will contact shortlisted candidates.</p>" +
      "</div>";
    status.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

})();
