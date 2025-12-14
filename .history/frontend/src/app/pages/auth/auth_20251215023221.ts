import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { FontAwesomeModule, FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faShieldAlt, faSyncAlt, faCheckCircle } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, FontAwesomeModule],
  templateUrl: './auth.html',
  styleUrls: ['./auth.css'],
})
export class AuthComponent {
  constructor(
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService,
    library: FaIconLibrary
  ) {
    library.addIcons(faShieldAlt, faSyncAlt, faCheckCircle);
  }

  mode = signal<'login' | 'register'>('login');

  captchaId: string = '';
  captchaImage: string = '';
  captchaInput: string = '';
  isCaptchaValidated = signal<boolean>(false);
  isUsernameValidated = signal<boolean>(false);
  showImage: boolean = false;
  loginData = {
    username: '',
    password: '',
  };
  showLoginPassword = false;

  registerData = {
    name: '',
    username: '',
    password: '',
  };
  showRegisterPassword = false;

  switchMode(newMode: 'login' | 'register') {
    this.mode.set(newMode);
    this.resetCaptcha();

    // Clear all form data
    this.loginData = {
      username: '',
      password: '',
    };
    this.registerData = {
      name: '',
      username: '',
      password: '',
    };
    this.isUsernameValidated.set(false);
    this.toastr.info(`Switched to ${newMode} mode`);
  }

  toggleLoginPassword() {
    this.showLoginPassword = !this.showLoginPassword;
  }

  toggleRegisterPassword() {
    this.showRegisterPassword = !this.showRegisterPassword;
  }

  // Check if username exists
  checkUsername() {
    if (!this.loginData.username || this.loginData.username.length < 3) {
      this.toastr.warning('Please enter a valid username (minimum 3 characters)');
      return;
    }

    this.authService.checkUsername(this.loginData.username).subscribe(
      (res) => {
        if (res.exists) {
          this.toastr.success(
            `Username "${this.loginData.username}" found! Please complete CAPTCHA.`,
            'Username Valid'
          );
          this.isUsernameValidated.set(true);
          this.generateCaptcha();
        } else {
          this.toastr.error(
            `Username "${this.loginData.username}" not found. Please check or register.`,
            'Username Invalid'
          );
          this.isUsernameValidated.set(false);
        }
      },
      (err) => {
        this.toastr.error('Error checking username');
        console.error('Username check error:', err);
      }
    );
  }

  generateCaptcha() {
    this.showImage = true;
    this.authService.generateCaptcha().subscribe(
      (res) => {
        this.captchaId = res.captchaId;
        this.captchaImage = `data:image/png;base64,${res.imageBase64}`;
        this.captchaInput = '';
        this.isCaptchaValidated.set(false);
        this.toastr.info('Captcha generated');
      },
      (err) => this.toastr.error('Error generating captcha')
    );
  }

  // Validate Captcha
  validateCaptcha() {
    if (!this.captchaInput) {
      this.toastr.warning('Please enter captcha');
      return;
    }

    console.log('Validating captcha...', this.captchaId, this.captchaInput);
    this.authService.validateCaptcha(this.captchaId, this.captchaInput).subscribe(
      (res) => {
        console.log('Validation response:', res);
        if (res.success) {
          this.isCaptchaValidated.set(true);
          console.log('isCaptchaValidated set to:', this.isCaptchaValidated());
          this.toastr.success('Captcha validated successfully');
          alert('Captcha validated successfully! Password field should appear now.');
        } else {
          this.toastr.error('Invalid captcha, try again');
          alert('Invalid captcha. Please try again.');
          this.generateCaptcha();
        }
      },
      (err) => {
        this.toastr.error('Captcha validation failed');
        console.error('Validation error:', err);
        alert('Error validating captcha: ' + err.message);
        this.generateCaptcha();
      }
    );
  }

  // Reset Captcha
  resetCaptcha() {
    this.captchaId = '';
    this.captchaImage = '';
    this.captchaInput = '';
    this.isCaptchaValidated.set(false);
    this.isUsernameValidated.set(false);
  }

  // Handle Login
  handleLogin() {
    if (!this.isCaptchaValidated()) {
      this.toastr.warning('Please validate captcha first');
      return;
    }

    const body = {
      username: this.loginData.username,
      password: this.loginData.password,
    };

    this.authService.login(body).subscribe(
      (res) => {
          console.log('Login response:', res);
        if (res.success) {
            this.toastr.success('Login successful! Redirecting...', 'Welcome');
          localStorage.setItem('username', res.username || '');
          localStorage.setItem('loggedIn', 'true');
          localStorage.setItem('role', res.role || '');
          localStorage.setItem('name', res.name || '');
          localStorage.setItem('userId', res.id?.toString() || '');

          if (res.role === 'ADMIN') {
            this.router.navigate(['admin/admindashboard']);
          } else {
            this.router.navigate(['user/dashboard']);
          }
        } else {
            // Check if it's an inactive account message
            const message = res.message || 'Invalid username or password';
            if (message.includes('inactive')) {
              this.toastr.error(message, 'Account Inactive', {
                timeOut: 8000,
                progressBar: true,
                closeButton: true
              });
            } else {
              this.toastr.error(message, 'Login Failed');
            }
        }
      },
        (err) => {
          console.error('Login error:', err);
          this.toastr.error(err.error?.message || 'Server error', 'Login Error');
        }
    );
  }

  // Handle Register
  handleRegister() {
    if (!this.registerData.name || !this.registerData.username || !this.registerData.password) {
      this.toastr.error('Please fill all fields');
      return;
    }

    const body = {
      name: this.registerData.name,
      username: this.registerData.username,
      password: this.registerData.password,
    };

    this.authService.register(body).subscribe(
      (res) => {
        if (res.success) {
          const username = this.registerData.username;
          this.toastr.success(
            `Welcome ${username}! You can now login.`,
            'Registration Successful',
            {
              timeOut: 5000,
              progressBar: true,
            }
          );
          localStorage.setItem('registeredUsername', username);
          localStorage.setItem('registeredName', res.name || '');

          // Clear form data
          this.registerData = {
            name: '',
            username: '',
            password: '',
          };

          // Switch to login mode
          this.switchMode('login');
        } else {
          this.toastr.error(res.message || 'Registration failed', 'Error');
        }
      },
      (err) => {
        const errorMsg = err.error?.message || 'Server error';
        this.toastr.error(errorMsg, 'Registration Error');
      }
    );
  }
}
