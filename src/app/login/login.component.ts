import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoginService } from '../services/Login/login.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  username: string = '';
  password: string = '';

  constructor(private router: Router) {}
  private LogionService = inject(LoginService);
errorMessage = '';

private readonly users: { username: string; password: string }[] = [
  { username: 'Admin', password: '1234' },
  { username: 'Unit1',  password: '1234' },
  { username: 'Unit2',  password: '1234' },
  { username: 'Unit3',  password: '1234' }
];

login() {
  this.errorMessage = '';

  if (!this.username || !this.password) {
    this.errorMessage = 'Please enter username and password';
    return;
  }
  
  this.LogionService.Login(this.username, this.password).subscribe({
    next: (data: any) => {
      if (data.success === true) {
        sessionStorage.setItem('loggedUser', data.userId);
        this.router.navigate(['/visitorGateEntry']);
      } else {
        this.errorMessage = data.message || 'Invalid User ID or Password';
      }
    },
    error: (err) => {
      console.error('Login failed', err);
      this.errorMessage = 'Server error. Please try again.';
    }
  });
  // login() {
  //   if (!this.username || !this.password) {
  //     alert('Please enter username and password');
  //     return;
  //   }

  //   // Temporary navigation.
  //   // We will connect the .NET login API later.
  //   this.router.navigate(['/visitorGateEntry']);
  // }
}
}
