/* ==========================================================================
   ApexPlanet Internship - Task 2
   Vanilla JavaScript — Login & Registration Logic
   ========================================================================== */

/* --------------------------------------------------------------------------
   Helper: Show Toast Notification
   -------------------------------------------------------------------------- */
function showToast(message, type = "success") {
  const toastContainer = document.getElementById("toastContainer");
  if (!toastContainer) return;

  const iconMap = {
    success: "bi-check-circle-fill text-success",
    danger: "bi-x-circle-fill text-danger",
    info: "bi-info-circle-fill text-info",
  };

  const toastEl = document.createElement("div");
  toastEl.className = "toast align-items-center border-0";
  toastEl.setAttribute("role", "alert");
  toastEl.setAttribute("aria-live", "assertive");
  toastEl.setAttribute("aria-atomic", "true");

  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">
        <i class="bi ${iconMap[type] || iconMap.info} me-2"></i>${message}
      </div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

  toastContainer.appendChild(toastEl);
  const bsToast = new bootstrap.Toast(toastEl, { delay: 3500 });
  bsToast.show();

  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}

/* --------------------------------------------------------------------------
   Helper: Validate Email Format
   -------------------------------------------------------------------------- */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/* --------------------------------------------------------------------------
   Helper: Toggle Password Visibility
   -------------------------------------------------------------------------- */
function setupPasswordToggle(buttonId, inputId) {
  const btn = document.getElementById(buttonId);
  const input = document.getElementById(inputId);
  if (!btn || !input) return;

  btn.addEventListener("click", () => {
    const isPassword = input.getAttribute("type") === "password";
    input.setAttribute("type", isPassword ? "text" : "password");
    const icon = btn.querySelector("i");
    icon.classList.toggle("bi-eye-fill", !isPassword);
    icon.classList.toggle("bi-eye-slash-fill", isPassword);
    btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });
}

/* --------------------------------------------------------------------------
   Helper: Set Field Error / Clear Error
   -------------------------------------------------------------------------- */
function setFieldError(inputEl, errorEl, message) {
  if (message) {
    inputEl.classList.add("is-invalid");
    errorEl.textContent = message;
  } else {
    inputEl.classList.remove("is-invalid");
    errorEl.textContent = "";
  }
}

/* --------------------------------------------------------------------------
   Helper: Loading Spinner Toggle on Buttons
   -------------------------------------------------------------------------- */
function setButtonLoading(button, isLoading) {
  const textSpan = button.querySelector(".btn-text");
  const spinner = button.querySelector(".spinner-border");
  if (isLoading) {
    button.disabled = true;
    spinner.classList.remove("d-none");
    if (textSpan) textSpan.textContent = "Please wait...";
  } else {
    button.disabled = false;
    spinner.classList.add("d-none");
  }
}

/* ==========================================================================
   LOGIN PAGE LOGIC
   ========================================================================== */
function initLoginPage() {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  setupPasswordToggle("toggleLoginPassword", "loginPassword");

  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const emailError = document.getElementById("loginEmailError");
  const passwordError = document.getElementById("loginPasswordError");
  const alertBox = document.getElementById("loginAlertBox");
  const submitBtn = document.getElementById("loginSubmitBtn");

  // Real-time validation
  emailInput.addEventListener("input", () => {
    if (!emailInput.value.trim()) {
      setFieldError(emailInput, emailError, "Email is required.");
    } else if (!isValidEmail(emailInput.value.trim())) {
      setFieldError(emailInput, emailError, "Please enter a valid email address.");
    } else {
      setFieldError(emailInput, emailError, "");
    }
  });

  passwordInput.addEventListener("input", () => {
    if (!passwordInput.value) {
      setFieldError(passwordInput, passwordError, "Password is required.");
    } else if (passwordInput.value.length < 6) {
      setFieldError(passwordInput, passwordError, "Password must be at least 6 characters.");
    } else {
      setFieldError(passwordInput, passwordError, "");
    }
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    alertBox.innerHTML = "";

    let valid = true;
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email) {
      setFieldError(emailInput, emailError, "Email is required.");
      valid = false;
    } else if (!isValidEmail(email)) {
      setFieldError(emailInput, emailError, "Please enter a valid email address.");
      valid = false;
    } else {
      setFieldError(emailInput, emailError, "");
    }

    if (!password) {
      setFieldError(passwordInput, passwordError, "Password is required.");
      valid = false;
    } else if (password.length < 6) {
      setFieldError(passwordInput, passwordError, "Password must be at least 6 characters.");
      valid = false;
    } else {
      setFieldError(passwordInput, passwordError, "");
    }

    if (!valid) {
      alertBox.innerHTML = `<div class="alert alert-danger py-2 small">Please fix the errors above before continuing.</div>`;
      return;
    }

    // Simulate async login request
    setButtonLoading(submitBtn, true);

    setTimeout(() => {
      setButtonLoading(submitBtn, false);

      // Demo credentials check using localStorage-registered users (if any) or a fixed demo account
      const storedUsers = JSON.parse(localStorage.getItem("apexUsers") || "[]");
      const matchedUser = storedUsers.find((u) => u.email === email);

      const isDemoAccount = email === "admin@gmail.com" && password === "admin123";

      if (isDemoAccount || matchedUser) {
        alertBox.innerHTML = `<div class="alert alert-success py-2 small"><i class="bi bi-check-circle-fill me-1"></i>Login successful! Redirecting...</div>`;
        showToast("Welcome back! Login successful.", "success");

        if (document.getElementById("rememberMe").checked) {
          localStorage.setItem("apexRememberedEmail", email);
        }

        loginForm.reset();
      } else {
        alertBox.innerHTML = `<div class="alert alert-danger py-2 small"><i class="bi bi-exclamation-triangle-fill me-1"></i>Invalid email or password. Try admin@gmail.com / admin123, or register first.</div>`;
        showToast("Invalid login credentials.", "danger");
      }
    }, 1200);
  });

  // Pre-fill remembered email
  const rememberedEmail = localStorage.getItem("apexRememberedEmail");
  if (rememberedEmail) {
    emailInput.value = rememberedEmail;
    document.getElementById("rememberMe").checked = true;
  }

  // Forgot password simulated send
  const resetSendBtn = document.getElementById("resetSendBtn");
  if (resetSendBtn) {
    resetSendBtn.addEventListener("click", () => {
      const resetEmail = document.getElementById("resetEmail").value.trim();
      if (!resetEmail || !isValidEmail(resetEmail)) {
        showToast("Please enter a valid email to reset password.", "danger");
        return;
      }
      showToast("Password reset link sent (demo simulation).", "info");
      const modalEl = document.getElementById("forgotPasswordModal");
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();
    });
  }
}

/* ==========================================================================
   REGISTRATION PAGE LOGIC
   ========================================================================== */
function initRegisterPage() {
  const registerForm = document.getElementById("registerForm");
  if (!registerForm) return;

  setupPasswordToggle("toggleRegPassword", "regPassword");
  setupPasswordToggle("toggleConfirmPassword", "confirmPassword");

  const fullName = document.getElementById("fullName");
  const username = document.getElementById("username");
  const regEmail = document.getElementById("regEmail");
  const regPassword = document.getElementById("regPassword");
  const confirmPassword = document.getElementById("confirmPassword");
  const acceptTerms = document.getElementById("acceptTerms");

  const fullNameError = document.getElementById("fullNameError");
  const usernameError = document.getElementById("usernameError");
  const regEmailError = document.getElementById("regEmailError");
  const regPasswordError = document.getElementById("regPasswordError");
  const confirmPasswordError = document.getElementById("confirmPasswordError");
  const termsError = document.getElementById("termsError");

  const emailAvailabilityMsg = document.getElementById("emailAvailabilityMsg");
  const strengthFill = document.getElementById("strengthFill");
  const strengthText = document.getElementById("strengthText");
  const alertBox = document.getElementById("registerAlertBox");
  const submitBtn = document.getElementById("registerSubmitBtn");

  // Existing emails for the dummy "already registered" simulation
  const existingEmails = ["admin@gmail.com", "test@example.com", "user@apexplanet.com"];

  /* ---- Full Name Validation ---- */
  fullName.addEventListener("input", () => {
    if (!fullName.value.trim()) {
      setFieldError(fullName, fullNameError, "Full name is required.");
    } else if (fullName.value.trim().length < 3) {
      setFieldError(fullName, fullNameError, "Name must be at least 3 characters.");
    } else {
      setFieldError(fullName, fullNameError, "");
    }
  });

  /* ---- Username Validation ---- */
  username.addEventListener("input", () => {
    const usernameRegex = /^[a-zA-Z0-9_]{4,16}$/;
    if (!username.value.trim()) {
      setFieldError(username, usernameError, "Username is required.");
    } else if (!usernameRegex.test(username.value.trim())) {
      setFieldError(username, usernameError, "4-16 characters: letters, numbers, underscores only.");
    } else {
      setFieldError(username, usernameError, "");
    }
  });

  /* ---- Email Validation + Dummy AJAX Availability Check ---- */
  let emailCheckTimeout;
  regEmail.addEventListener("input", () => {
    const email = regEmail.value.trim();
    emailAvailabilityMsg.textContent = "";
    emailAvailabilityMsg.className = "d-block mt-1";

    if (!email) {
      setFieldError(regEmail, regEmailError, "Email is required.");
      return;
    }
    if (!isValidEmail(email)) {
      setFieldError(regEmail, regEmailError, "Please enter a valid email address.");
      return;
    }
    setFieldError(regEmail, regEmailError, "");

    // Simulate async email availability check (debounced)
    clearTimeout(emailCheckTimeout);
    emailAvailabilityMsg.textContent = "Checking availability...";
    emailAvailabilityMsg.style.color = "var(--text-muted-light)";

    emailCheckTimeout = setTimeout(() => {
      const taken = existingEmails.includes(email.toLowerCase());
      const storedUsers = JSON.parse(localStorage.getItem("apexUsers") || "[]");
      const alreadyRegistered = storedUsers.some((u) => u.email === email.toLowerCase());

      if (taken || alreadyRegistered) {
        emailAvailabilityMsg.textContent = "✗ Email already exists";
        emailAvailabilityMsg.style.color = "#fb7185";
      } else {
        emailAvailabilityMsg.textContent = "✓ Email available";
        emailAvailabilityMsg.style.color = "var(--accent-emerald)";
      }
    }, 800);
  });

  /* ---- Password Strength Meter ---- */
  regPassword.addEventListener("input", () => {
    const val = regPassword.value;

    if (!val) {
      setFieldError(regPassword, regPasswordError, "Password is required.");
      strengthFill.style.width = "0%";
      strengthText.textContent = "Password strength";
      strengthText.style.color = "var(--text-muted-light)";
      return;
    }
    if (val.length < 6) {
      setFieldError(regPassword, regPasswordError, "Password must be at least 6 characters.");
    } else {
      setFieldError(regPassword, regPasswordError, "");
    }

    let score = 0;
    if (val.length >= 6) score++;
    if (val.length >= 10) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    const levels = [
      { width: "20%", color: "#fb7185", label: "Very Weak" },
      { width: "40%", color: "#fb923c", label: "Weak" },
      { width: "60%", color: "#facc15", label: "Fair" },
      { width: "80%", color: "#2dd4bf", label: "Strong" },
      { width: "100%", color: "#34d399", label: "Very Strong" },
    ];

    const levelIndex = Math.min(score, 5) - 1;
    const level = levels[Math.max(levelIndex, 0)];

    strengthFill.style.width = level.width;
    strengthFill.style.background = level.color;
    strengthText.textContent = level.label;
    strengthText.style.color = level.color;

    // Re-check confirm password match if already filled
    if (confirmPassword.value) {
      validatePasswordMatch();
    }
  });

  /* ---- Confirm Password Validation ---- */
  function validatePasswordMatch() {
    if (!confirmPassword.value) {
      setFieldError(confirmPassword, confirmPasswordError, "Please confirm your password.");
      return false;
    } else if (confirmPassword.value !== regPassword.value) {
      setFieldError(confirmPassword, confirmPasswordError, "Passwords do not match.");
      return false;
    } else {
      setFieldError(confirmPassword, confirmPasswordError, "");
      return true;
    }
  }
  confirmPassword.addEventListener("input", validatePasswordMatch);

  /* ---- Terms Checkbox Validation ---- */
  acceptTerms.addEventListener("change", () => {
    termsError.textContent = acceptTerms.checked ? "" : "You must accept the Terms & Conditions.";
  });

  /* ---- Form Submit ---- */
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    alertBox.innerHTML = "";

    let valid = true;
    const usernameRegex = /^[a-zA-Z0-9_]{4,16}$/;
    const email = regEmail.value.trim().toLowerCase();

    // Full Name
    if (!fullName.value.trim() || fullName.value.trim().length < 3) {
      setFieldError(fullName, fullNameError, "Please enter your full name (min 3 characters).");
      valid = false;
    }

    // Username
    if (!usernameRegex.test(username.value.trim())) {
      setFieldError(username, usernameError, "4-16 characters: letters, numbers, underscores only.");
      valid = false;
    }

    // Email
    if (!email || !isValidEmail(email)) {
      setFieldError(regEmail, regEmailError, "Please enter a valid email address.");
      valid = false;
    } else if (existingEmails.includes(email)) {
      setFieldError(regEmail, regEmailError, "This email is already registered.");
      valid = false;
    }

    // Password
    if (!regPassword.value || regPassword.value.length < 6) {
      setFieldError(regPassword, regPasswordError, "Password must be at least 6 characters.");
      valid = false;
    }

    // Confirm Password
    if (!validatePasswordMatch()) {
      valid = false;
    }

    // Terms
    if (!acceptTerms.checked) {
      termsError.textContent = "You must accept the Terms & Conditions.";
      valid = false;
    } else {
      termsError.textContent = "";
    }

    if (!valid) {
      alertBox.innerHTML = `<div class="alert alert-danger py-2 small">Please fix the errors above before continuing.</div>`;
      showToast("Please correct the highlighted fields.", "danger");
      return;
    }

    // Simulate async registration
    setButtonLoading(submitBtn, true);

    setTimeout(() => {
      setButtonLoading(submitBtn, false);

      // Save user to localStorage (demo only — not secure, frontend simulation)
      const storedUsers = JSON.parse(localStorage.getItem("apexUsers") || "[]");
      storedUsers.push({
        fullName: fullName.value.trim(),
        username: username.value.trim(),
        email: email,
      });
      localStorage.setItem("apexUsers", JSON.stringify(storedUsers));

      showToast("Account created successfully!", "success");

      const successModal = new bootstrap.Modal(document.getElementById("successModal"));
      successModal.show();

      registerForm.reset();
      strengthFill.style.width = "0%";
      strengthText.textContent = "Password strength";
      emailAvailabilityMsg.textContent = "";
    }, 1200);
  });
}

/* ==========================================================================
   INITIALIZE ON DOM READY
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initLoginPage();
  initRegisterPage();
});
