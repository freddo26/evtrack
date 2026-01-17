import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {

  show = false;
  username = "";
  password = "";
  
  acc = [
    {badgenum: "001", pass: "12345678", role: "officer"},
    {badgenum: "002", pass: "12345678", role: "admin"}
  ]

  verify() {
  const user = this.acc.find(
    a => a.badgenum === this.username && a.pass === this.password
  );

  if (!user) {
    console.log('Invalid badge number or password');
    return;
  }

  this.userService.setUser(user);

  if (user.role === 'admin') {
    alert('Login successful');
    this.router.navigate(['/admin']);
  } else {
    alert('Login successful');
    this.router.navigate(['/homepage']);
  }
}

  constructor(private router: Router, private userService: UserService) {}

}
