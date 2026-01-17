import { Injectable } from '@angular/core';
import { Router } from '@angular/router'; // Import ang Router

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private currentUser: { badgenum: string; role: string } | null = null;

  constructor(private router: Router) {} // I-inject ang Router

  setUser(user: { badgenum: string; role: string }) {
    this.currentUser = user;
  }

  getUser() {
    return this.currentUser;
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'admin';
  }

  logout() {
    this.currentUser = null;
    // FIX: "home" na ang target redirection
    this.router.navigate(['/home']); 
    console.log('FIDES Session Terminated');
  }
}