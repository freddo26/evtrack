import { Component, OnInit, ViewChild } from '@angular/core';
import { IonMenu } from '@ionic/angular';
import { Router } from '@angular/router';
import { DbService } from '../services/db.service';
import { UserService } from '../services/user.service'; // 1. Siguraduhing may import ng UserService

@Component({
  selector: 'app-homepage',
  templateUrl: './homepage.page.html',
  styleUrls: ['./homepage.page.scss'],
  standalone: false,
})
export class HomepagePage implements OnInit {
  @ViewChild(IonMenu) menu?: IonMenu;
  recentLogs: any[] = [];
  recentCases: any[] = [];
  isAdminUser: boolean = false;

  // 2. I-inject ang UserService sa constructor para maging functional
  constructor(
    private db: DbService,
    private userService: UserService, // <--- Ito ang kailangan para sa sidebar functions
    private router: Router
  ) { }

  ngOnInit() {
    this.isAdminUser = this.userService.isAdmin();
  }

  // 3. I-add ang logout function para sa sidebar button
  logout() {
    this.userService.logout();
  }

  async ionViewWillEnter() {
    try {
      const data = await this.db.getAllActivityLogs();
      if (data && data.length > 0) {
        this.recentLogs = data.sort((a: any, b: any) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
        ).slice(0, 10);
      }

      const casesData = await this.db.getAllCases();
      if (casesData && casesData.length > 0) {
        this.recentCases = casesData.slice(0, 5);
      }
    } catch (error) {
      console.error('Data sync failed:', error);
    }
  }

  toggleMenu() {
    this.menu?.toggle();
  }

  navigateToUpload(caseData: any) {
    this.router.navigate(['/upload'], {
      state: {
        caseId: caseData.id,
        caseName: caseData.name,
        picture: caseData.picture
      }
    });
  }
}
