import { Component, ViewChild, OnInit } from '@angular/core';
import { IonMenu } from '@ionic/angular';
import { DbService } from '../services/db.service';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-activitylog',
  templateUrl: './activitylog.page.html',
  styleUrls: ['./activitylog.page.scss'],
  standalone: false,
})
export class ActivitylogPage implements OnInit {
  @ViewChild(IonMenu) menu?: IonMenu;
  logs: any[] = [];
  filteredLogs: any[] = [];
  searchTerm: string = '';
  isAdminUser: boolean = false;

  constructor(private db: DbService, private userService: UserService) {}

  ngOnInit() {
    this.isAdminUser = this.userService.isAdmin();
  }

  logout() {
    this.userService.logout();
  }

  async ionViewWillEnter() {
    this.isAdminUser = this.userService.isAdmin();
    this.logs = await this.db.getAllActivityLogs();
    this.filterLogs();
  }

  toggleMenu() { this.menu?.toggle(); }

  onInput(ev: any) {
    this.searchTerm = ev.target.value.toLowerCase();
    this.filterLogs();
    ev.target.closest('.search-wrapper')?.classList.toggle('has-value', ev.target.value.length > 0);
  }

  filterLogs() {
    let filtered = this.logs;

    // Apply search filter
    if (this.searchTerm) {
      filtered = filtered.filter(log =>
        log.caseID.toLowerCase().includes(this.searchTerm) ||
        log.caseName.toLowerCase().includes(this.searchTerm) ||
        log.userBadge.toLowerCase().includes(this.searchTerm)
      );
    }

    this.filteredLogs = filtered;
  }
}