function togglePassword(id) {
          const pwd = document.getElementById(id);
          pwd.type = (pwd.type === "password") ? "text" : "password";
        }

// Enhanced login function with API integration
async function handleLogin() {
    const email = document.getElementById("Email").value.trim();
    const password = document.getElementById("password").value.trim();
    const role = document.getElementById("role").value.trim();

    if (email === "" || password === "" || role === "") {
        alert("Please enter all required details");
        return;
    }

    try {
        // Show loading state
        const loginButton = document.querySelector('button[onclick="handleLogin()"]');
        const originalText = loginButton.textContent;
        loginButton.textContent = "Logging in...";
        loginButton.disabled = true;

        // Normalize role to match backend enum
        let normalizedRole = role.toLowerCase();
        if (normalizedRole === "admin") {
            normalizedRole = "admin";
        } else if (normalizedRole === "hospital") {
            normalizedRole = "Hospital";
        } else if (normalizedRole === "vendor") {
            normalizedRole = "Vendor";
        }

        // Call the API
        const response = await window.drugInventoryAPI.login(email, password);
        
        console.log('Login response:', response);
        
        // Use role from API response if available, otherwise use form input
        const userRole = response.role || normalizedRole;
        
        console.log('User role for redirect:', userRole);
        
        // Store user role and email for dashboard routing
        localStorage.setItem('userRole', userRole);
        localStorage.setItem('userEmail', email);
        
        alert(`Login Successful! Welcome ${userRole}`);
        
        // Small delay to ensure localStorage is set before redirect
        setTimeout(() => {
            redirectToDashboard(userRole);
        }, 100);

    } catch (error) {
        console.error('Login error:', error);
        
        // Check if verification is required
        if (error.data && error.data.requiresVerification) {
            const userEmail = error.data.email || email;
            localStorage.setItem('pendingVerificationEmail', userEmail);
            alert(`Please verify your email address before logging in. Redirecting to verification page...`);
            window.location.href = "Otp.html";
            return;
        }
        
        alert(`Login failed: ${error.message}`);
    } finally {
        // Reset button state
        const loginButton = document.querySelector('button[onclick="handleLogin()"]');
        loginButton.textContent = "Login";
        loginButton.disabled = false;
    }
}

// Legacy login function for backward compatibility
function login() {
    handleLogin();
}

// Enhanced dashboard redirection function
function redirectToDashboard(role) {
  if (!role) {
    console.error('No role provided for redirect');
    alert("Error: No role specified. Please try logging in again.");
    return;
  }
  
  const roleLower = role.toLowerCase();
  console.log('Redirecting to dashboard for role:', roleLower);

  let dashboardUrl = null;
  
  switch (roleLower) {
    case "admin":
      dashboardUrl = "AdminHome.html";
      break;
    case "hospital":
      dashboardUrl = "HospitalHome.html";
      break;
    case "vendor":
      dashboardUrl = "VendorHome.html";
      break;
    default:
      console.error('Invalid role for redirect:', role);
      alert(`Invalid role: ${role}. Please contact support.`);
      return;
  }
  
  if (dashboardUrl) {
    console.log('Redirecting to:', dashboardUrl);
    // Use window.location.replace to prevent back button issues
    window.location.replace(dashboardUrl);
  }
}

// Legacy function for backward compatibility
function redirectlogin() {
  const role = document.getElementById("role").value.trim();
  redirectToDashboard(role);
}

// Enhanced signup function with API integration
async function handleSignup() {
    const name = document.getElementById("Name").value.trim();
    const email = document.getElementById("Email").value.trim();
    const phone = document.getElementById("phoneno").value.trim();
    const password = document.getElementById("password").value.trim();
    const role = document.getElementById("role").value.trim();

    // Validation
    if (name === "" || email === "" || phone === "" || password === "" || role === "") {
        alert("Please fill in all required fields");
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert("Please enter a valid email address");
        return;
    }

    // Phone validation - convert to string and remove any non-digit characters
    const phoneString = phone.toString().replace(/\D/g, '');
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phoneString)) {
        alert("Please enter a valid 10-digit phone number");
        return;
    }

    // Password validation
    if (password.length < 6) {
        alert("Password must be at least 6 characters long");
        return;
    }

    // Role normalization - map to backend enum values
    let normalizedRole = role.toLowerCase();
    // Map common variations to backend enum values
    if (normalizedRole === "admin") {
        normalizedRole = "admin";
    } else if (normalizedRole === "hospital" || normalizedRole === "hospital/staff") {
        normalizedRole = "Hospital"; // Note: backend expects capital H
    } else if (normalizedRole === "vendor" || normalizedRole === "pharmacist") {
        normalizedRole = "Vendor";
    }

    // Validate role matches backend enum
    const validRoles = ["admin", "Hospital", "Vendor"];
    if (!validRoles.includes(normalizedRole)) {
        alert("Please select a valid role (Admin, Hospital, or Vendor)");
        return;
    }

    try {
        // Show loading state
        const signupButton = document.querySelector('button[onclick="handleSignup()"]');
        const originalText = signupButton.textContent;
        signupButton.textContent = "Creating Account...";
        signupButton.disabled = true;

        // Prepare user data
        const userData = {
            name,
            email,
            phone: phoneString, // Use cleaned phone string
            password,
            role: normalizedRole
        };

        console.log('Sending registration data:', userData); // Debug log

        // Call the API
        const response = await window.drugInventoryAPI.register(userData);
        
        // Check if verification is required
        if (response.requiresVerification) {
            // Store email for verification page
            localStorage.setItem('pendingVerificationEmail', email);
            
            alert(`Registration successful! A verification code has been sent to ${email}. Please check your email.`);
            
            // Redirect to verification page
            window.location.href = "Otp.html";
        } else {
            alert(`Registration successful! Welcome ${name}`);
            // Redirect to login page
            window.location.href = "index.html";
        }

    } catch (error) {
        console.error('Signup error:', error);
        // Provide more detailed error message from backend
        let errorMessage = 'An unexpected error occurred. Please try again.';
        
        if (error.message) {
            errorMessage = error.message;
        } else if (error.data && error.data.error) {
            errorMessage = error.data.error;
        } else if (error.data && error.data.message) {
            errorMessage = error.data.message;
        }
        
        alert(`Registration failed: ${errorMessage}`);
    } finally {
        // Reset button state
        const signupButton = document.querySelector('button[onclick="handleSignup()"]');
        signupButton.textContent = "Sign Up";
        signupButton.disabled = false;
    }
}