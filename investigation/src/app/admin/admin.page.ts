import { Component, OnInit, ViewChild } from '@angular/core';
import { IonMenu } from '@ionic/angular';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { DbService } from '../services/db.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: false,
})
export class AdminPage implements OnInit {
  @ViewChild(IonMenu) menu?: IonMenu;
  isAdminUser: boolean = false;
  pendingCount: number = 0;
  totalCount: number = 0;
  completeCount: number = 0;
  recentLogs: any[] = [];

  constructor(private userService: UserService, private router: Router, private db: DbService) { }

  ngOnInit() {
    this.isAdminUser = this.userService.isAdmin();
  }

  async ionViewWillEnter() {
    this.isAdminUser = this.userService.isAdmin();
    const cases = await this.db.getAllCases();
    this.totalCount = cases.length;
    this.pendingCount = cases.filter(c => c.status === 'Under Review' || c.status === 'Incomplete').length;
    this.completeCount = cases.filter(c => c.status === 'Complete').length;

    const logs = await this.db.getAllActivityLogs();
    this.recentLogs = logs.slice();
  }

  toggleMenu() {
    this.menu?.toggle();
  }

  // FIXED LOGOUT
  logout() {
    this.userService.logout();
  }
}
