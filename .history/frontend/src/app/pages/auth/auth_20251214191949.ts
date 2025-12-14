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
  }

  toggleLoginPassword() {
    this.showLoginPassword = !this.showLoginPassword;
  }

  toggleRegisterPassword() {
    this.showRegisterPassword = !this.showRegisterPassword;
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
  }

  // Handle Login
  handleLogin() {
    if (!this.isCaptchaValidated()) {
      alert('Please validate the captcha first');
      this.toastr.warning('Please validate captcha first');
      return;
    }

    const body = {
      username: this.loginData.username,
      password: this.loginData.password,
    };

    this.authService.login(body).subscribe(
      (res) => {
        console.log('the value of this ' + res);
        if (res.success) {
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
          alert(res.message || 'Invalid Username or Password');
          this.toastr.error(res.message || 'Invalid username or password');
        }
      },
      (err) => alert('Login Error: ' + (err.error?.message || 'Server error'))
    );
  }

  // Handle Register
  handleRegister() {
    const body = {
      name: this.registerData.name,
      username: this.registerData.username,
      password: this.registerData.password,
    };

    this.authService.register(body).subscribe(
      (res) => {
        if (res.success) {
          alert('User Registered Successfully! You can now login.');
          this.toastr.success('Registration successful! Please login');
          localStorage.setItem('registeredUsername', this.registerData.username);
          localStorage.setItem('registeredName', res.name || '');
          this.registerData = {
            name: '',
            username: '',
            password: '',
          };
          this.switchMode('login');
        } else {
          this.toastr.error(res.message || 'Registration failed');
          alert(res.message || 'Registration failed');
        }
      },
      (err) => alert('Registration Error: ' + (err.error?.message || 'Server error'))
    );
  }
}
